import modeling from '@jscad/modeling'

const { booleans, colors, extrusions, primitives, text, transforms } = modeling
const { subtract, union } = booleans
const { colorize } = colors
const { cuboid, cylinder, polygon, roundedCuboid, roundedCylinder } = primitives
const { extrudeLinear } = extrusions
const { vectorText } = text
const { translate } = transforms

const DEFAULTS = {
  module: 'complete',
  blockLength: 180,
  blockWidth: 90,
  blockHeight: 18,
  wallThickness: 3,
  cornerRadius: 4,
  gameHeight: 3,
  pawnRadius: 5,
  pawnHeight: 10,
  nameText: 'Daniel',
  showName: true,
  title: 'L.A.N19',
  subtitle: '3d Druck aus Langen',
  boardLength: 180,
  boardWidth: 90,
  boardHeight: 18
}

const getParameterDefinitions = () => [
  {
    name: 'module',
    type: 'choice',
    caption: 'Modell',
    values: ['complete', 'base', 'mensch', 'pawns', 'text', 'chessboard'],
    captions: ['Komplett', 'Grundblock', 'Mensch ärgere Dich nicht', 'Figuren', 'Text', 'Schachbrett-Vorschau'],
    initial: DEFAULTS.module
  },
  {
    name: 'blockLength',
    type: 'number',
    caption: 'Länge des Grundblocks (mm)',
    initial: DEFAULTS.blockLength
  },
  {
    name: 'blockWidth',
    type: 'number',
    caption: 'Breite des Grundblocks (mm)',
    initial: DEFAULTS.blockWidth
  },
  {
    name: 'blockHeight',
    type: 'number',
    caption: 'Höhe des Grundblocks (mm)',
    initial: DEFAULTS.blockHeight
  },
  {
    name: 'gameHeight',
    type: 'number',
    caption: 'Höhe des Spielfeldes (mm)',
    initial: DEFAULTS.gameHeight
  },
  {
    name: 'pawnRadius',
    type: 'number',
    caption: 'Radius einer Figur (mm)',
    initial: DEFAULTS.pawnRadius
  },
  {
    name: 'pawnHeight',
    type: 'number',
    caption: 'Höhe einer Figur (mm)',
    initial: DEFAULTS.pawnHeight
  },
  {
    name: 'showName',
    type: 'checkbox',
    caption: 'Namensfeld anzeigen',
    checked: DEFAULTS.showName
  },
  {
    name: 'nameText',
    type: 'text',
    caption: 'Name oder Text',
    initial: DEFAULTS.nameText
  },
  {
    name: 'title',
    type: 'text',
    caption: 'Titel',
    initial: DEFAULTS.title
  },
  {
    name: 'subtitle',
    type: 'text',
    caption: 'Untertitel',
    initial: DEFAULTS.subtitle
  },
  {
    name: 'boardLength',
    type: 'number',
    caption: 'Schachbrett-Länge (mm)',
    initial: DEFAULTS.boardLength
  },
  {
    name: 'boardWidth',
    type: 'number',
    caption: 'Schachbrett-Breite (mm)',
    initial: DEFAULTS.boardWidth
  },
  {
    name: 'boardHeight',
    type: 'number',
    caption: 'Schachbrett-Höhe (mm)',
    initial: DEFAULTS.boardHeight
  }
]

const roundedPlate = (length, width, height, radius) => {
  const roundRadius = Math.min(
    radius,
    length / 2 - 0.001,
    width / 2 - 0.001,
    height / 2 - 0.001
  )

  return roundedCuboid({
    size: [length, width, height],
    roundRadius,
    segments: 32
  })
}

const textGeometry = (text, height = 8) => {
  if (!text?.trim()) return null
  const segments = vectorText(
    { height, align: 'center', input: text },
    text
  ).map(textSegment2D)

  return extrudeLinear({ height: 0.8 }, union(...segments))
}

const nameGeometry = (params) => {
  const showName = params.showName === true ||
    params.showName === 'true' ||
    params.showName === '1'

  if (!showName) return null
  return textGeometry(params.nameText)
}

const textSegment2D = (segment) => {
  if (segment.length >= 3) {
    return polygon({ points: segment })
  }

  const [start, end] = segment
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const length = Math.hypot(dx, dy)
  const nx = -dy / length * 0.4
  const ny = dx / length * 0.4

  return polygon({
    points: [
      [start[0] + nx, start[1] + ny],
      [end[0] + nx, end[1] + ny],
      [end[0] - nx, end[1] - ny],
      [start[0] - nx, start[1] - ny]
    ]
  })
}

const baseBlock = (params) => {
  const {
    blockLength,
    blockWidth,
    blockHeight,
    wallThickness,
    cornerRadius,
    nameText
  } = params
  const showName = params.showName === true ||
    params.showName === 'true' ||
    params.showName === '1'

  const plate = roundedPlate(
    blockLength,
    blockWidth,
    blockHeight,
    cornerRadius
  )

  const innerLength = blockLength - wallThickness * 2
  const innerWidth = blockWidth - wallThickness * 2
  const innerHeight = blockHeight - wallThickness
  const innerCenterZ = blockHeight / 2 - innerHeight / 2
  const inner = roundedCuboid({
    size: [innerLength, innerWidth, innerHeight],
    roundRadius: Math.max(1, cornerRadius - wallThickness),
    segments: 32,
    center: [0, 0, innerCenterZ]
  })

  const lowerShell = subtract(plate, inner)

  const rails = [
    [-blockLength / 2 + 8, 0, blockHeight / 2],
    [blockLength / 2 - 8, 0, blockHeight / 2]
  ].map((position) =>
    translate(position, cuboid({ size: [5, blockWidth - 16, 4] }))
  )

  const namePlateLength = Math.min(80, Math.max(20, nameText.length * 5))
  const namePlate = showName && nameText.trim()
    ? translate(
        [0, blockWidth / 2 - 12, blockHeight / 2 + 1],
        cuboid({ size: [namePlateLength, 18, 2] })
      )
    : null

  const namePart = nameGeometry(params)

  const body = union(lowerShell, ...rails)

  const personalizedParts = [
    ...(namePlate ? [namePlate] : []),
    ...(namePart
      ? [translate(
          [0, blockWidth / 2 - 12, blockHeight / 2 + 2],
          namePart
        )]
      : [])
  ]

  return personalizedParts.length ? [body, ...personalizedParts] : body
}

const createMarkerPattern = (positions, radius, height, baseHeight) =>
  positions.map(([x, y]) =>
    translate([x, y, baseHeight + height / 2], cylinder({
      radius,
      height,
      segments: 24
    }))
  )

const menschBoard = (params) => {
  const { blockLength, blockWidth, gameHeight, pawnRadius } = params
  const board = roundedPlate(
    blockLength - 8,
    blockWidth - 8,
    gameHeight,
    params.cornerRadius
  )

  const holeRadius = Math.max(2.8, pawnRadius * 0.55)
  const positions = []

  for (let x = -blockLength / 2 + 18; x <= blockLength / 2 - 18; x += 18) {
    positions.push([x, -12], [x, 12])
  }

  for (let y = -blockWidth / 2 + 18; y <= blockWidth / 2 - 18; y += 18) {
    positions.push([-blockLength / 2 + 18, y])
    positions.push([blockLength / 2 - 18, y])
  }

  const markerHeight = Math.max(1, gameHeight * 0.4)
  const markers = createMarkerPattern(
    positions,
    holeRadius,
    markerHeight,
    gameHeight / 2
  )

  const startZones = [
    [-blockLength / 2 + 28, -blockWidth / 2 + 28],
    [blockLength / 2 - 28, -blockWidth / 2 + 28],
    [-blockLength / 2 + 28, blockWidth / 2 - 28],
    [blockLength / 2 - 28, blockWidth / 2 - 28]
  ].flatMap(([x, y]) =>
    [
      [x - 7, y - 7],
      [x + 7, y - 7],
      [x - 7, y + 7],
      [x + 7, y + 7]
    ].map(([px, py]) =>
      translate([px, py, gameHeight / 2 + markerHeight / 2], cylinder({
        radius: holeRadius,
        height: markerHeight,
        segments: 24
      }))
    )
  )

  return [board, ...markers, ...startZones]
}

const pawn = (radius, height) => {
  return roundedCylinder({
    radius,
    height,
    roundRadius: Math.min(1.5, height / 4),
    segments: 32
  })
}

const pawns = (params) => {
  const pieces = []
  const spacing = params.pawnRadius * 3

  for (let player = 0; player < 4; player += 1) {
    for (let index = 0; index < 4; index += 1) {
      const x = (player - 1.5) * spacing * 2
      const y = (index - 1.5) * spacing
      pieces.push(translate(
        [x, y, 0],
        pawn(params.pawnRadius, params.pawnHeight)
      ))
    }
  }

  return union(...pieces)
}

const completeSet = (params) => {
  const base = baseBlock(params)
  const game = menschBoard(params).map((part) =>
    translate(
      [0, 0, params.blockHeight + params.gameHeight / 2],
      part
    )
  )
  const pieceSet = translate(
    [0, 0, params.blockHeight + params.gameHeight + 2],
    pawns(params)
  )

  const baseParts = Array.isArray(base) ? base : [base]
  return [...baseParts, ...game, pieceSet]
}

const chessboardPreview = (params) => {
  const boardLength = Number(params.boardLength) || DEFAULTS.boardLength
  const boardWidth = Number(params.boardWidth) || DEFAULTS.boardWidth
  const boardHeight = Number(params.boardHeight) || DEFAULTS.boardHeight
  const board = roundedPlate(
    boardLength,
    boardWidth,
    boardHeight,
    Math.min(params.cornerRadius, 4)
  )

  const squareLength = boardLength / 8
  const squareWidth = boardWidth / 8
  const squares = []

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square = cuboid({
        size: [squareLength - 0.35, squareWidth - 0.35, 1]
      })
      const position = [
        -boardLength / 2 + squareLength * (column + 0.5),
        -boardWidth / 2 + squareWidth * (row + 0.5),
        boardHeight / 2 + 0.55
      ]
      const colored = colorize(
        (row + column) % 2 === 0 ? [0.9, 0.82, 0.68] : [0.18, 0.22, 0.19],
        translate(position, square)
      )
      squares.push(colored)
    }
  }

  const coverZ = boardHeight + 13
  const cover = roundedPlate(
    boardLength + 5,
    boardWidth + 5,
    3,
    Math.min(params.cornerRadius, 4)
  )
  const coverPart = translate([0, 0, coverZ], cover)
  const titlePart = textGeometry(params.title, 8)
  const subtitlePart = textGeometry(params.subtitle, 4)
  const coverText = [
    ...(titlePart
      ? [translate([0, 5, coverZ + 2], titlePart)]
      : []),
    ...(subtitlePart
      ? [translate([0, -5, coverZ + 2], subtitlePart)]
      : [])
  ]

  return [board, ...squares, coverPart, ...coverText]
}

const main = (parameters = {}) => {
  const params = { ...DEFAULTS, ...parameters }
  const module = params.module

  if (module === 'base') return baseBlock(params)
  if (module === 'mensch') return menschBoard(params)
  if (module === 'pawns') return colorize([0.95, 0.55, 0.1], pawns(params))
  if (module === 'text') return nameGeometry(params)
  if (module === 'chessboard') return chessboardPreview(params)

  return completeSet(params)
}

export { getParameterDefinitions, main }
