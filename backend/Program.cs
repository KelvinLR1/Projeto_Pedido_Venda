using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting.WindowsServices;
using Microsoft.IdentityModel.Tokens;
using PortalPedidos.API.Infrastructure.Persistence.Context;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Application.Services;
using PortalPedidos.API.Infrastructure.Persistence.Repositories;
using PortalPedidos.API.Infrastructure.Auth;
using PortalPedidos.API.Core.Domain.Enums;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using System.Text;

var options = new WebApplicationOptions
{
    Args = args,
    ContentRootPath = WindowsServiceHelpers.IsWindowsService()
        ? AppContext.BaseDirectory : default
};

var builder = WebApplication.CreateBuilder(options);

// 1. Windows Service
builder.Host.UseWindowsService();

// 2. Banco de Dados PostgreSQL
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<LocalDbContext>(opt =>
    opt.UseNpgsql(connectionString));

// 3. HttpContext (necessário para ITenantContext)
builder.Services.AddHttpContextAccessor();

// 4. Injeção de Dependências
builder.Services.AddScoped<ITenantContext, HttpTenantContext>();
builder.Services.AddScoped<ITenantRepository, TenantRepository>();
builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<OrderPricingService>();

// 5. Autenticação JWT
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrEmpty(jwtKey))
    throw new InvalidOperationException("JWT Key não configurada. Defina 'Jwt:Key' em appsettings.json ou variável de ambiente.");

var key = Encoding.ASCII.GetBytes(jwtKey);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(x =>
    {
        x.RequireHttpsMetadata = false;
        x.SaveToken = true;
        x.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();

// 6. CORS (ajustar em produção para domínios específicos)
builder.Services.AddCors(opt =>
{
    opt.AddPolicy("AllowFrontend",
        policy => policy
            .WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyMethod()
            .AllowAnyHeader());
});

// 7. Rate Limiting no endpoint de login
builder.Services.AddRateLimiter(opt =>
{
    opt.AddFixedWindowLimiter("LoginPolicy", limiterOpt =>
    {
        limiterOpt.Window = TimeSpan.FromMinutes(1);
        limiterOpt.PermitLimit = 5;
        limiterOpt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        limiterOpt.QueueLimit = 0;
    });
});

var app = builder.Build();

// 8. Aplicar migrations e seed de dados na inicialização
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<LocalDbContext>();
    db.Database.Migrate();

    // Seed inicial: Tenant + Admin
    try
    {
        if (!db.Tenants.Any())
        {
            var tenant = new Tenant
            {
                Nome = "Empresa Demonstração",
                Codigo = "DEMO",
                ErpApiUrl = "https://api.erp-demo.com",
                ErpApiToken = "demo-token-123"
            };
            db.Tenants.Add(tenant);
            db.SaveChanges();
            Console.WriteLine($"✓ Tenant DEMO criado (ID: {tenant.Id})");

            // Desabilitar query filters durante seed para evitar conflitos com TenantId = 0
            db.ChangeTracker.QueryTrackingBehavior = Microsoft.EntityFrameworkCore.QueryTrackingBehavior.NoTracking;

            db.Usuarios.Add(new Usuario
            {
                Nome = "Administrador",
                Login = "admin",
                SenhaHash = BCrypt.Net.BCrypt.HashPassword("123456"),
                Role = "Admin",
                TenantId = tenant.Id
            });

            // Seed de Clientes Demo
            db.Customers.AddRange(
                new Customer { Name = "Tech Solutions LTDA", Cnpj = "12.345.678/0001-90", City = "São Paulo - SP", CreditLimit = 50000m, TenantId = tenant.Id },
                new Customer { Name = "Mercado Central SA", Cnpj = "98.765.432/0001-10", City = "Rio de Janeiro - RJ", CreditLimit = 30000m, TenantId = tenant.Id },
                new Customer { Name = "Construtora Alpha LTDA", Cnpj = "11.222.333/0001-44", City = "Belo Horizonte - MG", CreditLimit = 80000m, TenantId = tenant.Id },
                new Customer { Name = "Papelaria Dois Irmãos", Cnpj = "55.666.777/0001-22", City = "Curitiba - PR", CreditLimit = 10000m, TenantId = tenant.Id },
                new Customer { Name = "Livraria Cultura ME", Cnpj = "33.444.555/0001-88", City = "Porto Alegre - RS", CreditLimit = 15000m, TenantId = tenant.Id },
                new Customer { Name = "Distribuidora Brasil Foods", Cnpj = "22.111.999/0001-55", City = "Campinas - SP", CreditLimit = 120000m, TenantId = tenant.Id },
                new Customer { Name = "Farmácia Popular", Cnpj = "77.888.999/0001-33", City = "Fortaleza - CE", CreditLimit = 20000m, TenantId = tenant.Id }
            );

            // Seed de Produtos Demo
            db.Products.AddRange(
                new Product { Code = "PRD001", Name = "Notebook Profissional 15\"", Price = 3499.90m, TenantId = tenant.Id },
                new Product { Code = "PRD002", Name = "Monitor LED 24\" Full HD", Price = 899.00m, TenantId = tenant.Id },
                new Product { Code = "PRD003", Name = "Teclado Mecânico RGB", Price = 299.90m, TenantId = tenant.Id },
                new Product { Code = "PRD004", Name = "Mouse Sem Fio Ergonômico", Price = 149.90m, TenantId = tenant.Id },
                new Product { Code = "PRD005", Name = "Cadeira Ergonômica Premium", Price = 1250.00m, TenantId = tenant.Id },
                new Product { Code = "PRD006", Name = "Headset Bluetooth Noise Cancel", Price = 459.90m, TenantId = tenant.Id },
                new Product { Code = "PRD007", Name = "SSD 1TB NVMe M.2", Price = 329.00m, TenantId = tenant.Id },
                new Product { Code = "PRD008", Name = "Webcam Full HD 1080p", Price = 189.90m, TenantId = tenant.Id },
                new Product { Code = "PRD009", Name = "Switch de Rede 8 Portas", Price = 219.00m, TenantId = tenant.Id },
                new Product { Code = "PRD010", Name = "Nobreak 1500VA Senoidal", Price = 780.00m, TenantId = tenant.Id },
                new Product { Code = "PRD011", Name = "Impressora Laser Colorida", Price = 1890.00m, TenantId = tenant.Id },
                new Product { Code = "PRD012", Name = "Projetor 4K 3500 Lumens", Price = 2750.00m, TenantId = tenant.Id }
            );

            db.SaveChanges();
            Console.WriteLine("✓ Seed de dados concluído: Usuários, Clientes e Produtos criados!");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"✗ Erro ao executar seed: {ex.Message}");
        Console.WriteLine($"✗ Detalhes: {ex.InnerException?.Message}");
    }
}

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseCors("AllowFrontend");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Servir SPA React em produção
app.UseStaticFiles();
app.MapFallbackToFile("index.html");

app.Run();
