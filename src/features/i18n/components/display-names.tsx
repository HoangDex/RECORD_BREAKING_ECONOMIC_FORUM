"use client";

import { Fragment } from "react";
import { useLanguage } from "./language-provider";
import { useContributorName, usePersonNames } from "../hooks/use-person-names";

export function PersonName({ children }: { children: string }) {
  const { personName } = usePersonNames();
  return personName(children);
}

export function ContributorName({ children }: { children: string }) {
  return useContributorName(children);
}

export function ContributorList({ children }: { children: string }) {
  const locale = useLanguage()?.locale ?? "vi";
  if (locale === "vi") return children;

  return children.split(" & ").map((name, index) => (
    <Fragment key={index}>
      {index > 0 && " & "}
      <ContributorName>{name}</ContributorName>
    </Fragment>
  ));
}
