
using Microsoft.AspNetCore.Identity;
using my_app.Api.Models;

namespace my_app.Api.Endpoints;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth")
            .WithTags("Authentication");

        group.MapPost("/register", async (
            RegisterRequest request,
            UserManager<ApplicationUser> userManager) =>
        {
            var user = new ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                FullName = request.FullName
            };

            var result = await userManager.CreateAsync(
                user,
                request.Password
            );

            if (!result.Succeeded)
            {
                return Results.ValidationProblem(
                    result.Errors
                        .GroupBy(error => error.Code)
                        .ToDictionary(
                            group => group.Key,
                            group => group
                                .Select(error => error.Description)
                                .ToArray()
                        )
                );
            }

            return Results.Created(
                $"/api/auth/users/{user.Id}",
                new
                {
                    user.Id,
                    user.Email,
                    user.FullName
                }
            );
        })
        .WithName("Register")
        .WithSummary("Register a new user");

        return app;
    }
}

public record RegisterRequest(
    string Email,
    string Password,
    string FullName
);
