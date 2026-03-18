from rest_framework.pagination import PageNumberPagination


class ProductListPagination(PageNumberPagination):
    """Allow page_size query param for product list (e.g. homepage in-stock list)."""
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100
