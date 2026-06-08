using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Infrastructure.Persistence.Context;

namespace PortalPedidos.API.Infrastructure.Persistence.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly LocalDbContext _context;

    public ProductRepository(LocalDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Product>> GetAllAsync()
        => await _context.Products.ToListAsync();

    public async Task<Product?> GetByIdAsync(int id)
        => await _context.Products.FindAsync(id);

    public async Task<IEnumerable<Product>> SearchAsync(string term)
    {
        var lower = term.ToLower();
        return await _context.Products
            .Where(p => p.Name.ToLower().Contains(lower) || p.Code.ToLower().Contains(lower))
            .Take(30)
            .ToListAsync();
    }
}
