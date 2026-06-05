using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PortalPedidos.API.Data;
using PortalPedidos.API.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PortalPedidos.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly LocalDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(LocalDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var tenant = await _context.Tenants.FirstOrDefaultAsync(t => t.Codigo.ToUpper() == request.CodigoEmpresa.ToUpper());
        if (tenant == null)
            return Unauthorized(new { message = "Empresa não encontrada" });

        var user = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.TenantId == tenant.Id && u.Login == request.Login);

        // Simulando hash verificação simples para demonstração (Em PRD, usar BCrypt)
        if (user == null || user.SenhaHash != request.Senha)
            return Unauthorized(new { message = "Usuário ou senha inválidos" });

        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Key"] ?? "chave_secreta_super_segura_portal_pedidos_123");
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Login),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("TenantId", tenant.Id.ToString())
            }),
            Expires = DateTime.UtcNow.AddHours(8),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return Ok(new
        {
            user = new { user.Id, user.Nome, user.Login, user.Role, tenant = tenant.Nome },
            token = tokenHandler.WriteToken(token)
        });
    }
}

public class LoginRequest
{
    public string CodigoEmpresa { get; set; } = string.Empty;
    public string Login { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
}
