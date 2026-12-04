using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace my_app.Api.Migrations;

/// <inheritdoc />
public partial class _20261204025622_AgregarCategorias : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "CategoryId",
            table: "Todos",
            type: "int",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "Categories",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Categories", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Todos_CategoryId",
            table: "Todos",
            column: "CategoryId");

        migrationBuilder.CreateIndex(
            name: "IX_Categories_Name",
            table: "Categories",
            column: "Name",
            unique: true);

        migrationBuilder.AddForeignKey(
            name: "FK_Todos_Categories_CategoryId",
            table: "Todos",
            column: "CategoryId",
            principalTable: "Categories",
            principalColumn: "Id",
            onDelete: ReferentialAction.SetNull);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Todos_Categories_CategoryId",
            table: "Todos");

        migrationBuilder.DropTable(
            name: "Categories");

        migrationBuilder.DropIndex(
            name: "IX_Todos_CategoryId",
            table: "Todos");

        migrationBuilder.DropColumn(
            name: "CategoryId",
            table: "Todos");
    }
}
