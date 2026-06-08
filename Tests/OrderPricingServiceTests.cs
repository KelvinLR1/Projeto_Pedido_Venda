using FluentAssertions;
using PortalPedidos.API.Core.Application.Services;
using PortalPedidos.API.Core.Domain.Entities;
using PortalPedidos.API.Core.Domain.Enums;
using Xunit;

namespace PortalPedidos.API.Tests;

public class OrderPricingServiceTests
{
    private readonly OrderPricingService _sut;

    public OrderPricingServiceTests()
    {
        _sut = new OrderPricingService();
    }

    [Fact]
    public void CalculateTotals_Should_CalculateCorrectly_When_NoDiscounts()
    {
        // Arrange
        var order = new Order();
        order.Items.Add(new OrderItem { Quantity = 2, UnitPrice = 50, DiscountPercentage = 0 });
        order.Items.Add(new OrderItem { Quantity = 1, UnitPrice = 100, DiscountPercentage = 0 });

        // Act
        _sut.CalculateTotals(order);

        // Assert
        order.Subtotal.Should().Be(200);
        order.DiscountTotal.Should().Be(0);
        order.FinalTotal.Should().Be(200);
        order.Items.ElementAt(0).Total.Should().Be(100);
        order.Items.ElementAt(1).Total.Should().Be(100);
    }

    [Fact]
    public void CalculateTotals_Should_ApplyDiscountsCorrectly()
    {
        // Arrange
        var order = new Order();
        order.Items.Add(new OrderItem { Quantity = 2, UnitPrice = 50, DiscountPercentage = 10 }); // Sub: 100, Desc: 10, Total: 90
        order.Items.Add(new OrderItem { Quantity = 1, UnitPrice = 100, DiscountPercentage = 50 }); // Sub: 100, Desc: 50, Total: 50

        // Act
        _sut.CalculateTotals(order);

        // Assert
        order.Subtotal.Should().Be(200);
        order.DiscountTotal.Should().Be(60);
        order.FinalTotal.Should().Be(140);
        order.Items.ElementAt(0).Total.Should().Be(90);
        order.Items.ElementAt(1).Total.Should().Be(50);
    }

    [Fact]
    public void CalculateTotals_Should_ThrowException_When_OrderIsNull()
    {
        // Act
        Action action = () => _sut.CalculateTotals(null!);

        // Assert
        action.Should().Throw<ArgumentNullException>();
    }
}
