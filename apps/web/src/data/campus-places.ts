import type { VertexId } from "./campus-graph";

export type Destination = {
  name: string;
  aliases: string[];
  vertex: VertexId;
};

export const campusPlaces: Destination[] = [
  { name: "ACM Room", aliases: ["sala do acm", "acm feup"], vertex: "40001" },
  {
    name: "Secretaria",
    aliases: [
      "serviços académicos",
      "academic services",
      "student office",
      "secretariat",
    ],
    vertex: "90448",
  },
  {
    name: "Administração",
    aliases: ["edifício A", "building A", "administration"],
    vertex: "90450",
  },
  {
    name: "Edifício B",
    aliases: ["aulas", "building B", "classrooms"],
    vertex: "10001",
  },
  {
    name: "Biblioteca",
    aliases: ["library", "edifício C", "building C"],
    vertex: "19001",
  },
  {
    name: "CICA",
    aliases: [
      "centro de informática correia de araújo",
      "IT centre",
      "edifício D",
      "building D",
    ],
    vertex: "03005",
  },
  {
    name: "Química",
    aliases: ["DEQ", "chemical engineering", "edifício E", "building E"],
    vertex: "00406",
  },
  {
    name: "Minas e Metalurgia",
    aliases: ["mining and metallurgy", "edifício F", "building F"],
    vertex: "00457",
  },
  {
    name: "Bar de Minas",
    aliases: ["bar minas", "minas bar"],
    vertex: "00457",
  },
  {
    name: "Civil",
    aliases: ["DEC", "civil engineering", "edifício G", "building G"],
    vertex: "04035",
  },
  {
    name: "Civil Norte",
    aliases: ["civil north", "edifício H", "building H"],
    vertex: "10611",
  },
  {
    name: "Eletrotecnia",
    aliases: [
      "DEEC",
      "electrotecnia",
      "electrical engineering",
      "edifício I",
      "building I",
    ],
    vertex: "00578",
  },
  {
    name: "Eletrotecnia Norte",
    aliases: [
      "electrotecnia norte",
      "electrical engineering north",
      "edifício J",
      "building J",
    ],
    vertex: "15001",
  },
  { name: "Edifício K", aliases: ["building K"], vertex: "11080" },
  {
    name: "Mecânica",
    aliases: ["DEMec", "mechanical engineering", "edifício L", "building L"],
    vertex: "00671",
  },
  {
    name: "Mecânica Norte",
    aliases: ["mechanical engineering north", "edifício M", "building M"],
    vertex: "10915",
  },
  {
    name: "Garagem",
    aliases: ["garage", "edifício N", "building N"],
    vertex: "00815",
  },
  {
    name: "Cafetaria",
    aliases: ["cafeteria", "café", "edifício O", "building O"],
    vertex: "00816",
  },
  {
    name: "Central de Gases",
    aliases: ["gas supply", "edifício Q", "building Q"],
    vertex: "11082",
  },
  {
    name: "Laboratório de Engenharia do Ambiente",
    aliases: ["environmental engineering lab", "edifício R", "building R"],
    vertex: "11063",
  },
  {
    name: "INESC TEC",
    aliases: ["inesctec", "inesc", "inesc porto", "edifício S", "building S"],
    vertex: "11073",
  },
  {
    name: "INEGI",
    aliases: [
      "nave inegi",
      "instituto de ciência e inovação em engenharia mecânica e industrial",
      "edifício U",
      "building U",
    ],
    vertex: "11076",
  },
  {
    name: "Torre IDMEC",
    aliases: ["idmec tower", "edifício T", "building T"],
    vertex: "11078",
  },
  {
    name: "AEFEUP",
    aliases: [
      "ae feup",
      "associação de estudantes",
      "students association",
      "student union",
      "edifício X",
      "building X",
    ],
    vertex: "90474",
  },
  {
    name: "Cantina de Engenharia",
    aliases: [
      "cantina",
      "cantina feup",
      "SASUP",
      "refeitório",
      "canteen",
      "dining hall",
    ],
    vertex: "98720",
  },
  {
    name: "Pavilhão Desportivo",
    aliases: ["pavilhão", "sports hall", "sports pavilion"],
    vertex: "98721",
  },
  {
    name: "Entrada principal",
    aliases: ["main entrance", "entrada feup"],
    vertex: "90001",
  },
  {
    name: "Jardim Central",
    aliases: ["relvado", "central lawn", "central garden"],
    vertex: "00010",
  },
  {
    name: "Parque P1",
    aliases: ["P1", "estacionamento poente", "west parking"],
    vertex: "98717",
  },
  {
    name: "Parque P2",
    aliases: ["P2", "estacionamento visitantes", "visitor parking"],
    vertex: "98715",
  },
  {
    name: "Parque P3",
    aliases: ["P3", "estacionamento estudantes", "student parking"],
    vertex: "18701",
  },
  {
    name: "Parque P4",
    aliases: ["P4", "estacionamento sul", "south parking"],
    vertex: "98712",
  },
  {
    name: "Paragem junto à Biblioteca",
    aliases: ["autocarro biblioteca", "bus stop library", "frei vicente"],
    vertex: "08701",
  },
  {
    name: "Paragem junto à Cantina",
    aliases: ["autocarro cantina", "bus stop canteen", "frei vicente"],
    vertex: "98705",
  },
  {
    name: "Rua Dr. Roberto Frias",
    aliases: ["acesso poente", "west access"],
    vertex: "98718",
  },
];
