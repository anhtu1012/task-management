/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CSSProperties } from "react";
import {
  Column,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import React, { useMemo, useState } from "react";
import { DataTableProps } from "./props";
import PaginationControl from "@/components/ui/pagination-control";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const getCommonPinningStyles = (column: Column<any>): CSSProperties => {
  const isPinned = column.getIsPinned();
  // const isLastLeft = isPinned === "left" && column.getIsLastColumn("left");
  // const isFirstRight = isPinned === "right" && column.getIsFirstColumn("right");

  return {
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    position: isPinned ? "sticky" : "relative",
    width: column.getSize(),
    zIndex: isPinned ? 1 : 0,
    backgroundColor: isPinned ? "var(--background)" : undefined, // Use CSS variable or specific color
    // boxShadow: isLastLeft
    //   ? "-4px 0 4px -4px gray inset"
    //   : isFirstRight
    //   ? "4px 0 4px -4px gray inset"
    //   : undefined,
  };
};

export function DataTable<TData>({
  columns,
  data,
  sortable = true,
  onPageChange,
  pageSize,
  totalItems,
  usePagination,
  pinnedColumns = {},
  currentPage: controlledPage,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalPage, setInternalPage] = useState<number>(1);

  const currentPage = controlledPage ?? internalPage;

  // Add default index column (STT) and apply sortable toggle to all columns
  const processedColumns = useMemo((): ColumnDef<TData>[] => {
    const indexCol: ColumnDef<TData> = {
      id: "stt",
      header: "STT",
      cell: ({ row }) => {
        // If external pagination is used, compute global index
        if (usePagination && typeof pageSize === "number") {
          const offset = (currentPage - 1) * pageSize;
          return String(offset + row.index + 1);
        }
        return String(row.index + 1);
      },
      enableSorting: false,
    } as ColumnDef<TData>;

    const mapped = columns.map((c) => {
      const col = c as ColumnDef<TData>;
      return {
        ...col,
        enableSorting: col.enableSorting ?? sortable ?? true,
      };
    }) as ColumnDef<TData>[];

    return [indexCol, ...mapped];
  }, [columns, sortable, currentPage, pageSize, usePagination]);

  const t = useTranslations("common.table");

  const table = useReactTable({
    data,
    columns: processedColumns,
    state: { sorting, columnPinning: pinnedColumns },
    onSortingChange: setSorting,
    enablePinning: true,
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: pageSize ?? 10,
      },
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* TABLE */}
      <div className="rounded-xl border p-4">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const { column } = header;
                  return (
                    <TableHead
                      key={header.id}
                      style={{ ...getCommonPinningStyles(column) }}
                      className={cn(
                        header.column.getIsPinned() && "bg-background z-20",
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <div className="flex w-full items-center space-x-2">
                          <div className="flex-1">
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </div>
                          {header.column.getCanSort() ? (
                            <button
                              onClick={header.column.getToggleSortingHandler()}
                              className="text-sm text-muted-foreground"
                              aria-label="Toggle Sort"
                            >
                              {header.column.getIsSorted() === "asc"
                                ? "↑"
                                : header.column.getIsSorted() === "desc"
                                  ? "↓"
                                  : "↕"}
                            </button>
                          ) : null}
                        </div>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => {
                    const { column } = cell;
                    return (
                      <TableCell
                        key={cell.id}
                        style={{ ...getCommonPinningStyles(column) }}
                        className={cn(
                          cell.column.getIsPinned() && "bg-background z-10",
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  {t("noData")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-end">
        {(() => {
          // Compute total pages from totalItems and pageSize
          const effectiveTotalPages =
            typeof totalItems === "number" &&
            typeof pageSize === "number" &&
            pageSize > 0
              ? Math.max(1, Math.ceil(totalItems / pageSize))
              : undefined;

          if (typeof effectiveTotalPages !== "undefined") {
            // DataTable manages currentPage internally; call onPageChange when changed
            const handlePageChange = (p: number) => {
              if (controlledPage === undefined) {
                setInternalPage(p);
              }
              if (onPageChange) onPageChange(p);
            };

            return (
              <PaginationControl
                totalPages={effectiveTotalPages}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            );
          }

          // Fallback to internal table pagination controls
          return (
            <div className="flex items-center justify-end space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                {t("previous")}
              </Button>

              <span className="text-sm">
                {t("page")} {table.getState().pagination.pageIndex + 1}{" "}
                {t("of")} {table.getPageCount()}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                {t("next")}
              </Button>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
