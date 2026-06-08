using System;
using System.Collections.Generic;
using PortalPedidos.API.Core.Domain.Enums;

namespace PortalPedidos.API.Core.Domain.Entities;

public class Order
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Branch { get; set; } = string.Empty;
    public OrderType Type { get; set; }
    public OrderStatus Status { get; set; }
    
    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }
    
    public int TenantId { get; set; }
    public Tenant? Tenant { get; set; }
    
    // Pagamento
    public string PaymentCondition { get; set; } = string.Empty;
    public decimal AdvancePayment { get; set; }
    
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    
    // Totais calculados
    public decimal Subtotal { get; set; }
    public decimal DiscountTotal { get; set; }
    public decimal FinalTotal { get; set; }
}
