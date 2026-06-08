using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Infrastructure.Persistence.Context;

namespace PortalPedidos.API.Infrastructure.Persistence.Repositories;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly LocalDbContext _context;

    public UsuarioRepository(LocalDbContext context)
    {
        _context = context;
    }

    public async Task<Usuario?> GetByLoginAndTenantAsync(string login, int tenantId)
    {
        return await _context.Usuarios
            .IgnoreQueryFilters()  // Desabilita o global query filter durante autenticação
            .FirstOrDefaultAsync(u => u.TenantId == tenantId && u.Login == login);
    }
}
