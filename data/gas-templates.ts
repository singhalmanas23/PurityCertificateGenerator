import type { GasTemplate, GasRow } from "@/types";

function row(name: string, quantity: string, id: string): GasRow {
  return { id, name, quantity };
}

export const defaultGasTemplates: GasTemplate[] = [
  {
    id: "uhp-zero-air",
    gasKey: "uhp-zero-air",
    gasName: "UHP Grade Zero Air Gas Cylinder",
    productLabel: "UHP Grade Zero Air",
    purityStatement: "99.999% pure",
    introTemplate:
      "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
    rows: [
      row("Oxygen Gas", "20%", "z1"),
      row("Moisture", "Less than 2 PPM", "z2"),
      row("CO₂", "Nil", "z3"),
      row("Nitrogen", "80%", "z4"),
      row("CO", "Nil", "z5"),
      row("Hydrocarbon", "Nil", "z6"),
    ],
    notes: "Zero Air - standard industrial specification.",
  },
  {
    id: "uhp-hydrogen",
    gasKey: "uhp-hydrogen",
    gasName: "UHP Grade Hydrogen Gas Cylinder",
    productLabel: "UHP Grade Hydrogen",
    purityStatement: "99.999% pure",
    introTemplate:
      "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
    rows: [
      row("Oxygen Gas", "Nil", "h1"),
      row("Hydrogen", "99.999%", "h2"),
      row("Dew point", "-82 deg. C to -86 deg C", "h3"),
    ],
    notes: "Hydrogen UHP - dew point specification included.",
  },
  {
    id: "uhp-nitrogen",
    gasKey: "uhp-nitrogen",
    gasName: "UHP Grade Nitrogen Gas Cylinder",
    productLabel: "UHP Grade Nitrogen",
    purityStatement: "99.999% pure",
    introTemplate:
      "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
    rows: [
      row("Nitrogen", "99.999%", "n1"),
      row("Oxygen", "Less than 2 PPM", "n2"),
      row("Moisture", "Less than 2 PPM", "n3"),
      row("CO₂", "Nil", "n4"),
      row("CO", "Nil", "n5"),
      row("Hydrocarbon", "Nil", "n6"),
    ],
  },
  {
    id: "uhp-oxygen",
    gasKey: "uhp-oxygen",
    gasName: "UHP Grade Oxygen Gas Cylinder",
    productLabel: "UHP Grade Oxygen",
    purityStatement: "99.999% pure",
    introTemplate:
      "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
    rows: [
      row("Oxygen", "99.999%", "o1"),
      row("Nitrogen", "Less than 2 PPM", "o2"),
      row("Moisture", "Less than 2 PPM", "o3"),
      row("CO₂", "Nil", "o4"),
      row("Argon", "Nil", "o5"),
    ],
  },
  {
    id: "uhp-argon",
    gasKey: "uhp-argon",
    gasName: "UHP Grade Argon Gas Cylinder",
    productLabel: "UHP Grade Argon",
    purityStatement: "99.999% pure",
    introTemplate:
      "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
    rows: [
      row("Argon", "99.999%", "a1"),
      row("Oxygen", "Less than 2 PPM", "a2"),
      row("Nitrogen", "Less than 2 PPM", "a3"),
      row("Moisture", "Less than 2 PPM", "a4"),
      row("Hydrogen", "Nil", "a5"),
    ],
  },
];

export function createGasRow(name: string, quantity: string): GasRow {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name,
    quantity,
  };
}
