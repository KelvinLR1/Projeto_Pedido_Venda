using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Infrastructure.Persistence.Context;

namespace PortalPedidos.API.Infrastructure.Persistence.Repositories;

public class TenantRepository : ITenantRepository
{
    private readonly LocalDbContext _context;

    public TenantRepository(LocalDbContext context)
    {
        _context = context;
    }

    public async Task<Tenant?> GetByCodigoAsync(string codigo)
    {
        return await _context.Tenants.FirstOrDefaultAsync(t => t.Codigo.ToUpper() == codigo.ToUpper());
    }
}
