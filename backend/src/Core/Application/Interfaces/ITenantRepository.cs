using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Core.Application.Interfaces;

public interface ITenantRepository
{
    Task<Tenant?> GetByCodigoAsync(string codigo);
}
