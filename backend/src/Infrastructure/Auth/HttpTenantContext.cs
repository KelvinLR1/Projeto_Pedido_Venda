using System.Security.Claims;
using PortalPedidos.API.Core.Application.Interfaces;

namespace PortalPedidos.API.Infrastructure.Auth;

/// <summary>
/// Implementação que lê o TenantId diretamente do claim JWT da requisição HTTP atual.
/// </summary>
public class HttpTenantContext : ITenantContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public HttpTenantContext(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public int TenantId
    {
        get
        {
            var claim = _httpContextAccessor.HttpContext?.User?.FindFirst("TenantId");
            if (claim != null && int.TryParse(claim.Value, out var tenantId))
                return tenantId;

            // Retorna 0 se não autenticado (o middleware de auth vai barrar antes)
            return 0;
        }
    }
}
