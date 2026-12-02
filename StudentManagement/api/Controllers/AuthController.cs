using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using StudentApi.DTOs;
using StudentApi.Models;
using StudentApi.Repositories;
using Microsoft.Data.SqlClient;

namespace StudentApi.Controllers;

[Route("api/[controller]")]
[ApiController]
[AllowAnonymous]
public class AuthController : ControllerBase
{
    private readonly AuthRepository _authRepository;
    private readonly IConfiguration _configuration;

    public AuthController(
        AuthRepository authRepository,
        IConfiguration configuration)
    {
        _authRepository = authRepository;
        _configuration = configuration;
    }

    // Register User
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        User user = new User
        {
            Name = request.Name,
            Email = request.Email
        };

        try
        {
            await _authRepository.RegisterUser(user, request.Password);

            return Ok(new
            {
                message = "User registered successfully"
            });
        }
        catch (SqlException ex) when (ex.Number == 2601 || ex.Number == 2627)
        {
            return Conflict(new
            {
                message = "Email already registered"
            });
        }
    }

    // Login User
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        User? user = await _authRepository.LoginUser(
            request.Email,
            request.Password
        );

        if (user == null)
        {
            return Unauthorized(new
            {
                message = "Invalid email or password"
            });
        }

        // Create JWT Claims
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role)
        };

        // Get JWT settings
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(
                _configuration["Jwt:Key"]!
            )
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        // Generate JWT Token
        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(
                Convert.ToDouble(
                    _configuration["Jwt:ExpiresInMinutes"]
                )
            ),
            signingCredentials: credentials
        );

        string jwtToken = new JwtSecurityTokenHandler()
            .WriteToken(token);

        return Ok(new
        {
            message = "Login successful",
            token = jwtToken,
            user = new
            {
                user.Id,
                user.Name,
                user.Email,
                user.Role
            }
        });
    }
}
