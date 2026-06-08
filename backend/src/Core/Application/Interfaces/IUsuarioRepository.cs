using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Core.Application.Interfaces;

public interface IUsuarioRepository
{
    Task<Usuario?> GetByLoginAndTenantAsync(string login, int tenantId);
}
