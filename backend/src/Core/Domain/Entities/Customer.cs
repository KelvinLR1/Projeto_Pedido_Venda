namespace PortalPedidos.API.Core.Domain.Entities;

public class Customer
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Cnpj { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public decimal CreditLimit { get; set; }
    public int TenantId { get; set; }
    
    public Tenant? Tenant { get; set; }
}
