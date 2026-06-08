using Microsoft.EntityFrameworkCore;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Infrastructure.Persistence.Context;

namespace PortalPedidos.API.Infrastructure.Persistence.Repositories;

public class CustomerRepository : ICustomerRepository
{
    private readonly LocalDbContext _context;

    public CustomerRepository(LocalDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Customer>> GetAllAsync()
        => await _context.Customers.ToListAsync();

    public async Task<Customer?> GetByIdAsync(int id)
        => await _context.Customers.FindAsync(id);

    public async Task<IEnumerable<Customer>> SearchAsync(string term)
    {
        var lower = term.ToLower();
        return await _context.Customers
            .Where(c => c.Name.ToLower().Contains(lower) || c.Cnpj.Contains(term))
            .Take(20)
            .ToListAsync();
    }
}
