namespace my_app.Api.Dtos;

public record PagedResponse<T>(
    List<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public record TodoStatsResponse(int Total, int Pending, int Done);