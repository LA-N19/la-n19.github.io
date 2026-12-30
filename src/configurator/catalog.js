export const productCatalog = [
  {
    id: 'chess_board2',
    name: 'Schachbrett 2',
    description: 'Parametrisches Schachbrett mit live Titel und Untertitel.',
    previewModule: 'chessboard',
    production: {
      source: 'solidcraft',
      objectId: 'chess_board2',
      sourceFile: 'chess/chess_board2.scprt',
      yaml: 'solidcraft_convert.yaml',
    },
    parameters: [
      { name: 'title', label: 'Titel', type: 'text', default: 'L.A.N19' },
      { name: 'subtitle', label: 'Untertitel', type: 'text', default: '3d Druck aus Langen' },
      { name: 'boardLength', label: 'Länge (mm)', type: 'number', default: 180 },
      { name: 'boardWidth', label: 'Breite (mm)', type: 'number', default: 90 },
      { name: 'boardHeight', label: 'Höhe (mm)', type: 'number', default: 18 },
    ],
  },
  {
    id: 'travel_board_game',
    name: 'Reisespielblock',
    description: 'Modularer Reise-Spieleblock mit optionalem Namensfeld.',
    previewModule: 'complete',
    production: {
      source: 'jscad',
      objectId: 'travel_board_game',
      sourceFile: '3d_modells/travel_board_games/jscad/src/main.js',
      yaml: 'jscad',
    },
    parameters: [
      { name: 'nameText', label: 'Name oder Text', type: 'text', default: 'Daniel' },
      { name: 'showName', label: 'Namensfeld anzeigen', type: 'checkbox', default: true },
      { name: 'blockLength', label: 'Länge (mm)', type: 'number', default: 180 },
      { name: 'blockWidth', label: 'Breite (mm)', type: 'number', default: 90 },
      { name: 'blockHeight', label: 'Höhe (mm)', type: 'number', default: 18 },
    ],
  },
]

export function getProduct(productId) {
  return productCatalog.find((product) => product.id === productId)
}

export function getDefaultParameters(product) {
  return Object.fromEntries(
    product.parameters.map((parameter) => [parameter.name, parameter.default]),
  )
}
