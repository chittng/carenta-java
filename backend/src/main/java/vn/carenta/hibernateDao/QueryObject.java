package vn.carenta.hibernateDao;

public class QueryObject {
    private final int page;
    private final int pageSize;

    public QueryObject(int page, int pageSize) {
        this.page = page;
        this.pageSize = pageSize;
    }

    public int getOffset() {
        return page * pageSize;
    }

    public int getPageSize() {
        return pageSize;
    }
}
