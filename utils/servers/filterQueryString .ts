/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  FilterBuilder,
  FilterOperationType,
} from "@chax-at/prisma-filter-common";

interface ISingleFilter<T = any> {
  field: string;
  type: FilterOperationType;
  value: T;
}

interface ISingleOrder {
  field: string;
  dir: "asc" | "desc";
}

interface FilterQueryStringTypeItem {
  key: string;
  type: FilterOperationType;
  value: any;
  dir?: "asc" | "desc";
}

type FilterQueryStringType = FilterQueryStringTypeItem[];

export const filterQueryString = (
  listFilter: FilterQueryStringType,
  orderFilter: ISingleOrder[] = [],
) => {
  const filter: ISingleFilter<any>[] = [];
  const order: ISingleOrder[] = [];

  listFilter.forEach((itemFilter) => {
    // Skip 'limit' and 'offset' keys as filter items since they're handled separately
    if (itemFilter.key !== "limit" && itemFilter.key !== "offset") {
      const filterItem: ISingleFilter<any> = {
        field: itemFilter.key,
        type: itemFilter.type,
        value: itemFilter.value,
      };
      filter.push(filterItem);
    }

    // Chỉ thêm order nếu có dir
    if (itemFilter.dir) {
      const orderItem: ISingleOrder = {
        field: itemFilter.key,
        dir: itemFilter.dir,
      };
      order.push(orderItem);
    }
  });

  // Kiểm tra xem trong filter đã có limit chưa
  const limitFilter = listFilter.find((item) => item.key === "limit");
  const limitValue = limitFilter
    ? parseInt(limitFilter.value, 10)
    : process.env.NEXT_PUBLIC_LIMIT_QUERY
      ? parseInt(process.env.NEXT_PUBLIC_LIMIT_QUERY, 10)
      : 10;

  // Kiểm tra xem trong filter đã có page chưa
  const pageFilter = listFilter.find((item) => item.key === "page");
  const pageValue = pageFilter ? parseInt(pageFilter.value, 10) : 1;

  // Tính toán offset từ page và limit nếu cần cho FilterBuilder
  const offsetValue = (pageValue - 1) * limitValue;

  const queryString = FilterBuilder.buildFilterQueryString({
    limit: limitValue,
    offset: offsetValue,
    filter,
    order: [...order, ...orderFilter],
  });

  // Thay thế offset bằng page trong query string nếu FilterBuilder tạo ra offset
  return queryString.replace(/offset=\d+/, `page=${pageValue}`);
};
