using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Core.Application.Interfaces;

public interface IOrderRepository
{
    Task<IEnumerable<Order>> GetAllAsync();
    Task<Order?> GetByIdAsync(int id);
    Task<Order> CreateAsync(Order order);
}
