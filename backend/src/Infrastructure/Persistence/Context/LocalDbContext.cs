using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Infrastructure.Persistence.Context;

public class LocalDbContext : DbContext
{
    private readonly ITenantContext _tenantContext;

    public LocalDbContext(DbContextOptions<LocalDbContext> options, ITenantContext tenantContext) 
        : base(options)
    {
        _tenantContext = tenantContext;
    }

    public DbSet<Tenant> Tenants { get; set; } = null!;
    public DbSet<Usuario> Usuarios { get; set; } = null!;
    public DbSet<Customer> Customers { get; set; } = null!;
    public DbSet<Product> Products { get; set; } = null!;
    public DbSet<Order> Orders { get; set; } = null!;
    public DbSet<OrderItem> OrderItems { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Tenant>()
            .HasIndex(t => t.Codigo)
            .IsUnique();
            
        modelBuilder.Entity<Usuario>()
            .HasIndex(u => new { u.TenantId, u.Login })
            .IsUnique();

        // Filtros Globais de Multi-tenancy — dinâmicos via ITenantContext
        modelBuilder.Entity<Customer>().HasQueryFilter(c => c.TenantId == _tenantContext.TenantId);
        modelBuilder.Entity<Product>().HasQueryFilter(p => p.TenantId == _tenantContext.TenantId);
        modelBuilder.Entity<Order>().HasQueryFilter(o => o.TenantId == _tenantContext.TenantId);
        modelBuilder.Entity<Usuario>().HasQueryFilter(u => u.TenantId == _tenantContext.TenantId);

        // Relacionamentos
        modelBuilder.Entity<Order>()
            .HasMany(o => o.Items)
            .WithOne(i => i.Order)
            .HasForeignKey(i => i.OrderId);
    }
}
