using Microsoft.AspNetCore.Identity;

namespace my_app.Api.Models;

public class ApplicationUser : IdentityUser
{
    public string? FullName { get; set; }
}