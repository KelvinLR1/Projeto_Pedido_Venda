using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortalPedidos.API.Core.Application.Interfaces;
using PortalPedidos.API.Core.Application.Services;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Core.Domain.Enums;

namespace PortalPedidos.API.Adapters.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICustomerRepository _customerRepository;
    private readonly IProductRepository _productRepository;
    private readonly OrderPricingService _pricingService;
    private readonly ITenantContext _tenantContext;

    public OrdersController(
        IOrderRepository orderRepository,
        ICustomerRepository customerRepository,
        IProductRepository productRepository,
        OrderPricingService pricingService,
        ITenantContext tenantContext)
    {
        _orderRepository = orderRepository;
        _customerRepository = customerRepository;
        _productRepository = productRepository;
        _pricingService = pricingService;
        _tenantContext = tenantContext;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var orders = await _orderRepository.GetAllAsync();

        var result = orders.Select(o => new
        {
            o.Id,
            o.CreatedAt,
            o.Branch,
            Status = o.Status.ToString(),
            Type = o.Type.ToString(),
            o.PaymentCondition,
            o.Subtotal,
            o.DiscountTotal,
            o.FinalTotal,
            Customer = o.Customer == null ? null : new
            {
                o.Customer.Id,
                o.Customer.Name,
                o.Customer.Cnpj,
                o.Customer.City
            },
            ItemCount = o.Items.Count
        });

        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var order = await _orderRepository.GetByIdAsync(id);
        if (order == null)
            return NotFound(new { message = "Pedido não encontrado." });

        return Ok(order);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest request)
    {
        var customer = await _customerRepository.GetByIdAsync(request.CustomerId);
        if (customer == null)
            return BadRequest(new { message = "Cliente inválido ou não encontrado." });

        if (request.Items == null || request.Items.Count == 0)
            return BadRequest(new { message = "O pedido deve conter pelo menos um item." });

        if (request.AdvancePayment < 0)
            return BadRequest(new { message = "O adiantamento não pode ser negativo." });

        var order = new Order
        {
            TenantId = _tenantContext.TenantId,
            CustomerId = request.CustomerId,
            Branch = request.Branch,
            Type = request.Type,
            Status = request.Type == OrderType.Orcamento ? OrderStatus.Rascunho : OrderStatus.Sincronizando,
            PaymentCondition = request.PaymentCondition,
            AdvancePayment = request.AdvancePayment,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var item in request.Items)
        {
            if (item.Quantity <= 0)
                return BadRequest(new { message = "A quantidade dos itens deve ser maior que zero." });

            if (item.DiscountPercentage < 0 || item.DiscountPercentage > 100)
                return BadRequest(new { message = "O desconto dos itens deve estar entre 0% e 100%." });

            var product = await _productRepository.GetByIdAsync(item.ProductId);
            if (product == null)
                return BadRequest(new { message = $"Produto {item.ProductId} inválido ou não encontrado." });

            order.Items.Add(new OrderItem
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                UnitPrice = product.Price,
                DiscountPercentage = item.DiscountPercentage
            });
        }

        _pricingService.CalculateTotals(order);

        if (request.Type == OrderType.Pedido && order.FinalTotal > customer.CreditLimit)
            return BadRequest(new { message = "Pedido excede o limite de crédito do cliente." });

        var created = await _orderRepository.CreateAsync(order);

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, new
        {
            created.Id,
            created.FinalTotal,
            Status = created.Status.ToString(),
            created.CreatedAt
        });
    }
}

public class CreateOrderRequest
{
    public int CustomerId { get; set; }
    public string Branch { get; set; } = "01";
    public OrderType Type { get; set; }
    public string PaymentCondition { get; set; } = string.Empty;
    public decimal AdvancePayment { get; set; }
    public List<CreateOrderItemRequest> Items { get; set; } = new();
}

public class CreateOrderItemRequest
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal DiscountPercentage { get; set; }
}
