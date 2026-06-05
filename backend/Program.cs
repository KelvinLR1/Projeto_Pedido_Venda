using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting.WindowsServices;
using Microsoft.IdentityModel.Tokens;
using PortalPedidos.API.Data;
using System.Text;

var options = new WebApplicationOptions
{
    Args = args,
    ContentRootPath = WindowsServiceHelpers.IsWindowsService() 
        ? AppContext.BaseDirectory : default
};

var builder = WebApplication.CreateBuilder(options);

// 1. Configurar Windows Service
builder.Host.UseWindowsService();

// 2. Configurar Banco de Dados SQLite Local
var dbPath = Path.Combine(builder.Environment.ContentRootPath, "portalpedidos.db");
builder.Services.AddDbContext<LocalDbContext>(opt => 
    opt.UseSqlite($"Data Source={dbPath}"));

// 3. Configurar Autenticação JWT
var key = Encoding.ASCII.GetBytes(builder.Configuration["Jwt:Key"] ?? "chave_secreta_super_segura_portal_pedidos_123");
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

// Cors para Desenvolvimento do Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder => builder.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

// Garantir que o banco seja criado/atualizado na inicialização
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<LocalDbContext>();
    db.Database.EnsureCreated();
    
    // Seed para testes
    if (!db.Tenants.Any())
    {
        var tenant = new PortalPedidos.API.Models.Tenant
        {
            Nome = "Empresa Demonstração",
            Codigo = "DEMO",
            ErpApiUrl = "https://api.erp-demo.com",
            ErpApiToken = "123456"
        };
        db.Tenants.Add(tenant);
        db.SaveChanges();
        
        db.Usuarios.Add(new PortalPedidos.API.Models.Usuario
        {
            Nome = "Administrador",
            Login = "admin",
            SenhaHash = "123456",
            Role = "Admin",
            TenantId = tenant.Id
        });
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// 4. Configurar para servir a SPA (Frontend React) em Produção
app.UseStaticFiles(); // O frontend será publicado na pasta wwwroot
app.MapFallbackToFile("index.html");

app.Run();
