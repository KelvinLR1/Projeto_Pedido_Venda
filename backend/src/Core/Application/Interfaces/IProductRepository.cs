using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Core.Application.Interfaces;

public interface IProductRepository
{
    Task<IEnumerable<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);
    Task<IEnumerable<Product>> SearchAsync(string term);
}
