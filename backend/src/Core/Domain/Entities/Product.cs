namespace PortalPedidos.API.Core.Domain.Entities;

public class Product
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int TenantId { get; set; }
    
    public Tenant? Tenant { get; set; }
}
