namespace PortalPedidos.API.Core.Application.Interfaces;

/// <summary>
/// Fornece o TenantId do usuário autenticado no contexto da requisição atual.
/// </summary>
public interface ITenantContext
{
    int TenantId { get; }
}
