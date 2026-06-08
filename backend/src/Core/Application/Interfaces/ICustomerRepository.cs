using PortalPedidos.API.Core.Domain.Entities;

namespace PortalPedidos.API.Core.Application.Interfaces;

public interface ICustomerRepository
{
    Task<IEnumerable<Customer>> GetAllAsync();
    Task<Customer?> GetByIdAsync(int id);
    Task<IEnumerable<Customer>> SearchAsync(string term);
}
