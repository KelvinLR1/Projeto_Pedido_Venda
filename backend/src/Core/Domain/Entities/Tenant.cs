namespace PortalPedidos.API.Core.Domain.Entities;

public class Tenant
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Codigo { get; set; } = string.Empty; // Ex: EMPRESA_A - usado no login
    public string ErpApiUrl { get; set; } = string.Empty;
    public string ErpApiToken { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Relacionamentos
    public ICollection<Usuario> Usuarios { get; set; } = new List<Usuario>();
}
