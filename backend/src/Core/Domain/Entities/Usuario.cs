using System.Text.Json.Serialization;

namespace PortalPedidos.API.Core.Domain.Entities;

public class Usuario
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Login { get; set; } = string.Empty;
    
    [JsonIgnore]
    public string SenhaHash { get; set; } = string.Empty;
    
    public string Role { get; set; } = "User"; // Admin, User
    
    public int TenantId { get; set; }
    
    [JsonIgnore]
    public Tenant? Tenant { get; set; }
}
