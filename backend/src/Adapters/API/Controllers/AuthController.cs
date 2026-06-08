using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PortalPedidos.API.Core.Application.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PortalPedidos.API.Infrastructure.Persistence.Context;
using PortalPedidos.API.Core.Domain.Entities;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PortalPedidos.API.Adapters.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly ITenantRepository _tenantRepository;
    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IConfiguration _configuration;

    public AuthController(ITenantRepository tenantRepository, IUsuarioRepository usuarioRepository, IConfiguration configuration)
    {
        _tenantRepository = tenantRepository;
        _usuarioRepository = usuarioRepository;
        _configuration = configuration;
    }

    [HttpPost("login")]
    [EnableRateLimiting("LoginPolicy")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var tenant = await _tenantRepository.GetByCodigoAsync(request.CodigoEmpresa);
        if (tenant == null)
            return Unauthorized(new { message = "Empresa não encontrada" });

        var user = await _usuarioRepository.GetByLoginAndTenantAsync(request.Login, tenant.Id);

        // Usando BCrypt para verificação real
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Senha, user.SenhaHash))
            return Unauthorized(new { message = "Usuário ou senha inválidos" });

        var tokenHandler = new JwtSecurityTokenHandler();
        
        var jwtKey = _configuration["Jwt:Key"];
        if (string.IsNullOrEmpty(jwtKey))
        {
            throw new InvalidOperationException("JWT Key is not configured.");
        }
        var key = Encoding.ASCII.GetBytes(jwtKey);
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
