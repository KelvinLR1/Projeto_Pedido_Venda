using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Infrastructure.Persistence.Context;

namespace PortalPedidos.API.Infrastructure.Persistence.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly LocalDbContext _context;

    public OrderRepository(LocalDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Order>> GetAllAsync()
        => await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items)
                .ThenInclude(i => i.Product)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

    public async Task<Order?> GetByIdAsync(int id)
        => await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items)
                .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task<Order> CreateAsync(Order order)
    {
        _context.Orders.Add(order);
        await _context.SaveChangesAsync();
        return order;
    }
}
