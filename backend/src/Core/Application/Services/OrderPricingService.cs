using PortalPedidos.API.Core.Domain.Entities;
using System.Linq;

namespace PortalPedidos.API.Core.Application.Services;

public class OrderPricingService
{
    public void CalculateTotals(Order order)
    {
        if (order == null) throw new ArgumentNullException(nameof(order));

        decimal subtotal = 0;
        decimal discountTotal = 0;

        foreach (var item in order.Items)
        {
            var itemSubtotal = item.Quantity * item.UnitPrice;
            var itemDiscount = itemSubtotal * (item.DiscountPercentage / 100);
            
            item.Total = itemSubtotal - itemDiscount;
            
            subtotal += itemSubtotal;
            discountTotal += itemDiscount;
        }

        order.Subtotal = subtotal;
        order.DiscountTotal = discountTotal;
        order.FinalTotal = subtotal - discountTotal;
    }
}
