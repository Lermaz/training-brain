namespace my_app.Api.Models;

public class Category
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public List<TodoItem> Todos { get; set; } = [];
}