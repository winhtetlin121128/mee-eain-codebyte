import type { ReactNode } from "react";
export function Table({ headings, children }: { headings: string[]; children: ReactNode }) { return <div className="panel table-wrap"><table className="table"><thead><tr>{headings.map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
