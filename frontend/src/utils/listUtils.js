export const LIST_PRIVACY = {
  PUBLIC: 0,
  FOLLOWED: 20,
  PRIVATE: 40,
};

export const PRIVACY_OPTIONS = [
  {
    value: LIST_PRIVACY.PUBLIC,
    label: "Pública",
    description: "Qualquer pessoa pode visualizar.",
  },
  {
    value: LIST_PRIVACY.FOLLOWED,
    label: "Pessoas que sigo",
    description: "Visível para os usuários que você segue.",
  },
  {
    value: LIST_PRIVACY.PRIVATE,
    label: "Privada",
    description: "Somente você pode visualizar.",
  },
];

export function isBasicList(list) {
  return ["Jogos Favoritos", "Jogos Completados"].includes(list?.name);
}

export function getPrivacyLabel(privacy) {
  return (
    PRIVACY_OPTIONS.find((option) => option.value === privacy)?.label ??
    "Desconhecida"
  );
}
