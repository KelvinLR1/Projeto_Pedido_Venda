using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Models;

namespace PortalPedidos.API.Data;

public class LocalDbContext : DbContext
{
    public LocalDbContext(DbContextOptions<LocalDbContext> options) : base(options)
    {
    }

    public DbSet<Tenant> Tenants { get; set; } = null!;
    public DbSet<Usuario> Usuarios { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Tenant>()
            .HasIndex(t => t.Codigo)
            .IsUnique();
            
        modelBuilder.Entity<Usuario>()
            .HasIndex(u => new { u.TenantId, u.Login })
            .IsUnique();

        // Seed de um tenant e usuário padrão para testes iniciais se necessário
    }
}
