--[[
=======================================================================
  TownBuilder                                          (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > TownBuilder
  Used by:        HussServer (runs on the server when you press Play)
=======================================================================
  Builds the colorful town square out of plain Parts: plaza, fountain,
  shops, lamps, flags, trees and the ceremony banner. The plaza center
  is at (0, 0, 0); the kids stand on the red rug and face +Z.
--]]

local CollectionService = game:GetService("CollectionService")

local CONFIG = {
	PlazaSize = 72, -- studs (square)
	TileSize = 8,
	TileColors = { Color3.fromRGB(255, 238, 212), Color3.fromRGB(246, 205, 172) },
	CurbColor = Color3.fromRGB(214, 206, 196),
	GrassColor = Color3.fromRGB(106, 190, 86),
	RugColor = Color3.fromRGB(196, 28, 44),
	GoldColor = Color3.fromRGB(255, 196, 46),
	StoneColor = Color3.fromRGB(226, 222, 214),
	WaterColor = Color3.fromRGB(84, 198, 255),
	BannerText = "SWORD CEREMONY",
	FountainZ = -22,
	BuildingColors = {
		Color3.fromRGB(255, 160, 170),
		Color3.fromRGB(140, 222, 190),
		Color3.fromRGB(255, 220, 110),
		Color3.fromRGB(140, 196, 255),
		Color3.fromRGB(196, 160, 255),
		Color3.fromRGB(255, 186, 120),
	},
	RoofColors = {
		Color3.fromRGB(200, 70, 70),
		Color3.fromRGB(60, 120, 150),
		Color3.fromRGB(110, 70, 160),
		Color3.fromRGB(70, 140, 80),
		Color3.fromRGB(190, 110, 50),
	},
	ShopNames = { "BAKERY", "TOYS", "PIZZA", "SWORDS", "CANDY", "BOOKS", "PETS", "ICE CREAM", "MAGIC", "TACOS" },
	WindowDayColor = Color3.fromRGB(170, 220, 255),
	LampColor = Color3.fromRGB(255, 212, 150),
	FlagColors = {
		Color3.fromRGB(235, 50, 60),
		Color3.fromRGB(255, 200, 40),
		Color3.fromRGB(60, 150, 255),
		Color3.fromRGB(80, 200, 90),
		Color3.fromRGB(255, 120, 200),
	},
}

local TownBuilder = {}
TownBuilder.CONFIG = CONFIG

-- Tags the client uses to switch lights on at night.
TownBuilder.WINDOW_TAG = "HussWindow"
TownBuilder.LAMP_TAG = "HussLamp"
TownBuilder.LIGHT_TAG = "HussLampLight"

local PLAZA_TOP = 0.2

-----------------------------------------------------------------------
-- small helpers
-----------------------------------------------------------------------
local function shade(c: Color3, k: number): Color3
	return Color3.new(math.clamp(c.R * k, 0, 1), math.clamp(c.G * k, 0, 1), math.clamp(c.B * k, 0, 1))
end

local function block(parent: Instance, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material?): Part
	local p = Instance.new("Part")
	p.Anchored = true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

local function wedge(parent: Instance, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material?): WedgePart
	local p = Instance.new("WedgePart")
	p.Anchored = true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

-- Upright cylinder: height along Y, standing with its center at pos.
local function cylinder(parent: Instance, height: number, diameter: number, pos: Vector3, color: Color3, material: Enum.Material?): Part
	local p = Instance.new("Part")
	p.Shape = Enum.PartType.Cylinder
	p.Anchored = true
	p.Size = Vector3.new(height, diameter, diameter)
	p.CFrame = CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(90))
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

local function ball(parent: Instance, diameter: number, pos: Vector3, color: Color3, material: Enum.Material?): Part
	local p = Instance.new("Part")
	p.Shape = Enum.PartType.Ball
	p.Anchored = true
	p.Size = Vector3.new(diameter, diameter, diameter)
	p.CFrame = CFrame.new(pos)
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

local function model(parent: Instance, name: string): Model
	local m = Instance.new("Model")
	m.Name = name
	m.Parent = parent
	return m
end

-- Text painted on one face of a part.
local function signText(part: BasePart, face: Enum.NormalId, text: string, color: Color3, font: Enum.Font)
	local gui = Instance.new("SurfaceGui")
	gui.Face = face
	gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	gui.PixelsPerStud = 40
	gui.LightInfluence = 0.6
	gui.Parent = part
	local label = Instance.new("TextLabel")
	label.BackgroundTransparency = 1
	label.Size = UDim2.fromScale(0.94, 0.86)
	label.Position = UDim2.fromScale(0.03, 0.07)
	label.Font = font
	label.Text = text
	label.TextScaled = true
	label.TextColor3 = color
	label.Parent = gui
	local stroke = Instance.new("UIStroke")
	stroke.Thickness = 3
	stroke.Color = Color3.fromRGB(60, 30, 20)
	stroke.Parent = label
end

-----------------------------------------------------------------------
-- pieces of the town
-----------------------------------------------------------------------
local function ground(town: Instance)
	local base = workspace:FindFirstChild("Baseplate")
	if base and base:IsA("BasePart") then
		base.Color = CONFIG.GrassColor
		base.Material = Enum.Material.Grass
		for _, child in ipairs(base:GetChildren()) do
			if child:IsA("Texture") or child:IsA("Decal") then
				child:Destroy()
			end
		end
	else
		block(town, Vector3.new(1024, 4, 1024), CFrame.new(0, -2, 0), CONFIG.GrassColor, Enum.Material.Grass).Name = "Ground"
	end
	-- nobody spawns in this place, so the spawn pad would only be in the way
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("SpawnLocation") then
			d:Destroy()
		end
	end
end

local function plaza(town: Instance)
	local m = model(town, "Plaza")
	local n = math.floor(CONFIG.PlazaSize / CONFIG.TileSize)
	local s = CONFIG.TileSize
	local start = -CONFIG.PlazaSize / 2 + s / 2
	for i = 0, n - 1 do
		for j = 0, n - 1 do
			local color = CONFIG.TileColors[((i + j) % 2) + 1]
			block(m, Vector3.new(s, PLAZA_TOP, s), CFrame.new(start + i * s, PLAZA_TOP / 2, start + j * s), color)
		end
	end
	local half = CONFIG.PlazaSize / 2
	local curb = CONFIG.CurbColor
	block(m, Vector3.new(CONFIG.PlazaSize + 2, 0.5, 1), CFrame.new(0, 0.25, half + 0.5), curb)
	block(m, Vector3.new(CONFIG.PlazaSize + 2, 0.5, 1), CFrame.new(0, 0.25, -half - 0.5), curb)
	block(m, Vector3.new(1, 0.5, CONFIG.PlazaSize), CFrame.new(half + 0.5, 0.25, 0), curb)
	block(m, Vector3.new(1, 0.5, CONFIG.PlazaSize), CFrame.new(-half - 0.5, 0.25, 0), curb)

	-- red rug where the kids stand
	block(m, Vector3.new(17, 0.06, 4.8), CFrame.new(0, PLAZA_TOP + 0.03, 0), CONFIG.RugColor, Enum.Material.Fabric).Name = "Rug"
	block(m, Vector3.new(17, 0.07, 0.25), CFrame.new(0, PLAZA_TOP + 0.035, 2.3), CONFIG.GoldColor, Enum.Material.Fabric)
	block(m, Vector3.new(17, 0.07, 0.25), CFrame.new(0, PLAZA_TOP + 0.035, -2.3), CONFIG.GoldColor, Enum.Material.Fabric)
end

local function banner(town: Instance)
	local m = model(town, "Banner")
	local z = -8
	for _, x in ipairs({ -8.5, 8.5 }) do
		cylinder(m, 10, 0.7, Vector3.new(x, PLAZA_TOP + 5, z), Color3.fromRGB(250, 250, 250))
		ball(m, 1.1, Vector3.new(x, PLAZA_TOP + 10.3, z), CONFIG.GoldColor, Enum.Material.Metal)
	end
	local board = block(m, Vector3.new(16.4, 3.2, 0.35), CFrame.new(0, PLAZA_TOP + 8.2, z), CONFIG.RugColor, Enum.Material.Fabric)
	block(m, Vector3.new(16.9, 0.3, 0.4), CFrame.new(0, PLAZA_TOP + 9.85, z), CONFIG.GoldColor, Enum.Material.Metal)
	block(m, Vector3.new(16.9, 0.3, 0.4), CFrame.new(0, PLAZA_TOP + 6.55, z), CONFIG.GoldColor, Enum.Material.Metal)
	-- the board faces +Z (towards the camera) = its Back face
	signText(board, Enum.NormalId.Back, CONFIG.BannerText, CONFIG.GoldColor, Enum.Font.FredokaOne)
end

local function fountain(town: Instance)
	local m = model(town, "Fountain")
	local c = Vector3.new(0, 0, CONFIG.FountainZ)
	local stone = CONFIG.StoneColor
	cylinder(m, 1.3, 15, c + Vector3.new(0, PLAZA_TOP + 0.65, 0), stone)
	cylinder(m, 0.2, 13.4, c + Vector3.new(0, PLAZA_TOP + 1.32, 0), CONFIG.WaterColor, Enum.Material.Glass).Transparency = 0.1
	-- rim (a ring of short blocks so the water shows inside)
	for i = 0, 11 do
		local a = math.rad(i * 30)
		local p = c + Vector3.new(math.cos(a) * 7.15, PLAZA_TOP + 1.6, math.sin(a) * 7.15)
		local tangent = Vector3.new(-math.sin(a), 0, math.cos(a))
		block(m, Vector3.new(0.8, 0.7, 3.95), CFrame.lookAt(p, p + tangent), shade(stone, 0.95))
	end
	cylinder(m, 3.6, 1.8, c + Vector3.new(0, PLAZA_TOP + 3.1, 0), stone)
	cylinder(m, 0.6, 5.6, c + Vector3.new(0, PLAZA_TOP + 5.1, 0), stone)
	cylinder(m, 0.12, 4.8, c + Vector3.new(0, PLAZA_TOP + 5.42, 0), CONFIG.WaterColor, Enum.Material.Glass)
	local top = ball(m, 1.1, c + Vector3.new(0, PLAZA_TOP + 6.0, 0), CONFIG.GoldColor, Enum.Material.Metal)

	local spray = Instance.new("ParticleEmitter")
	spray.Name = "Spray"
	spray.EmissionDirection = Enum.NormalId.Top
	spray.Speed = NumberRange.new(9, 12)
	spray.SpreadAngle = Vector2.new(12, 12)
	spray.Acceleration = Vector3.new(0, -26, 0)
	spray.Lifetime = NumberRange.new(1.1, 1.3)
	spray.Rate = 70
	spray.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.28), NumberSequenceKeypoint.new(1, 0.12) })
	spray.Color = ColorSequence.new(Color3.fromRGB(205, 238, 255))
	spray.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(1, 0.7) })
	spray.LightEmission = 0.3
	spray.Parent = top
end

-- One shop. cf = ground point at the middle of the building, facing
-- the plaza with its local +Z side (the shop front).
local function building(parent: Instance, cf: CFrame, w: number, h: number, d: number, color: Color3, roofColor: Color3, shopName: string)
	local m = model(parent, "Shop_" .. shopName)
	block(m, Vector3.new(w, h, d), cf * CFrame.new(0, h / 2, 0), color)
	block(m, Vector3.new(w + 0.4, 1, d + 0.4), cf * CFrame.new(0, 0.5, 0), shade(color, 0.78))
	block(m, Vector3.new(w + 0.5, 0.5, d + 0.5), cf * CFrame.new(0, h - 0.25, 0), shade(color, 0.85))

	-- gable roof (ridge along local X)
	local rh = math.min(6, w * 0.45)
	local half = d / 2 + 0.6
	wedge(m, Vector3.new(w + 1.2, rh, half), cf * CFrame.new(0, h + rh / 2, half / 2) * CFrame.Angles(0, math.pi, 0), roofColor)
	wedge(m, Vector3.new(w + 1.2, rh, half), cf * CFrame.new(0, h + rh / 2, -half / 2), roofColor)

	local front = d / 2
	local white = Color3.fromRGB(250, 250, 245)

	-- upper windows
	local cols = (w >= 10) and 3 or 2
	local rowY = 9.5
	while rowY + 1.6 < h - 0.5 do
		for c = 1, cols do
			local x = (c - (cols + 1) / 2) * (w / (cols + 0.4))
			block(m, Vector3.new(2.4, 3.0, 0.25), cf * CFrame.new(x, rowY, front + 0.1), white)
			local glass = block(m, Vector3.new(1.85, 2.45, 0.2), cf * CFrame.new(x, rowY, front + 0.2), CONFIG.WindowDayColor)
			CollectionService:AddTag(glass, TownBuilder.WINDOW_TAG)
			block(m, Vector3.new(2.7, 0.25, 0.6), cf * CFrame.new(x, rowY - 1.6, front + 0.3), white)
		end
		rowY += 4.5
	end

	-- ground floor: door, shop window, awning, sign
	block(m, Vector3.new(3.0, 4.8, 0.25), cf * CFrame.new(-w * 0.24, 2.6, front + 0.08), white)
	block(m, Vector3.new(2.5, 4.4, 0.3), cf * CFrame.new(-w * 0.24, 2.4, front + 0.12), shade(roofColor, 0.75))
	ball(m, 0.3, (cf * CFrame.new(-w * 0.24 + 0.8, 2.4, front + 0.35)).Position, CONFIG.GoldColor, Enum.Material.Metal)
	local shopWindow = block(m, Vector3.new(w * 0.36, 2.8, 0.25), cf * CFrame.new(w * 0.2, 2.7, front + 0.12), CONFIG.WindowDayColor)
	CollectionService:AddTag(shopWindow, TownBuilder.WINDOW_TAG)
	block(m, Vector3.new(w * 0.36 + 0.5, 0.3, 0.7), cf * CFrame.new(w * 0.2, 1.15, front + 0.3), white)

	local stripes = 6
	local aw = w * 0.92
	for i = 1, stripes do
		local sx = -aw / 2 + (i - 0.5) * aw / stripes
		local stripeColor = (i % 2 == 0) and white or roofColor
		wedge(m, Vector3.new(aw / stripes, 1.1, 1.8), cf * CFrame.new(sx, 5.55, front + 0.9) * CFrame.Angles(0, math.pi, 0), stripeColor)
	end

	local sign = block(m, Vector3.new(w * 0.62, 1.6, 0.3), cf * CFrame.new(0, 7.0, front + 0.18), Color3.fromRGB(255, 250, 235))
	block(m, Vector3.new(w * 0.62 + 0.3, 1.9, 0.2), cf * CFrame.new(0, 7.0, front + 0.06), shade(roofColor, 0.8))
	signText(sign, Enum.NormalId.Back, shopName, shade(roofColor, 0.9), Enum.Font.FredokaOne)
	return m
end

local function shops(town: Instance)
	local m = model(town, "Shops")
	local colors, roofs, names = CONFIG.BuildingColors, CONFIG.RoofColors, CONFIG.ShopNames
	local k = 0
	local function nextShop(cf: CFrame, w: number, h: number)
		k += 1
		building(m, cf, w, h, 12, colors[(k - 1) % #colors + 1], roofs[(k - 1) % #roofs + 1], names[(k - 1) % #names + 1])
	end
	local heights = { 16, 21, 14, 23, 15, 19, 17, 22 }
	-- back row (behind the fountain), fronts face +Z
	for i, x in ipairs({ -30, -18, -6, 6, 18, 30 }) do
		nextShop(CFrame.new(x, 0, -45), 11.4, heights[(i - 1) % #heights + 1])
	end
	-- left row, fronts face +X
	for i, z in ipairs({ -26, -13, 0, 13, 26 }) do
		nextShop(CFrame.new(-45, 0, z) * CFrame.Angles(0, math.rad(90), 0), 12, heights[(i + 2) % #heights + 1])
	end
	-- right row, fronts face -X
	for i, z in ipairs({ -26, -13, 0, 13, 26 }) do
		nextShop(CFrame.new(45, 0, z) * CFrame.Angles(0, math.rad(-90), 0), 12, heights[(i + 4) % #heights + 1])
	end
	-- front row (behind the camera), fronts face -Z
	for i, x in ipairs({ -24, -8, 8, 24 }) do
		nextShop(CFrame.new(x, 0, 47) * CFrame.Angles(0, math.pi, 0), 13, heights[(i + 1) % #heights + 1])
	end
end

local function lamp(parent: Instance, pos: Vector3)
	local m = model(parent, "Lamp")
	local metal = Color3.fromRGB(38, 66, 52)
	cylinder(m, 0.5, 1.3, pos + Vector3.new(0, PLAZA_TOP + 0.25, 0), metal, Enum.Material.Metal)
	cylinder(m, 8.6, 0.45, pos + Vector3.new(0, PLAZA_TOP + 4.5, 0), metal, Enum.Material.Metal)
	block(m, Vector3.new(1.3, 0.25, 1.3), CFrame.new(pos + Vector3.new(0, PLAZA_TOP + 8.9, 0)), metal, Enum.Material.Metal)
	local globe = ball(m, 1.5, pos + Vector3.new(0, PLAZA_TOP + 9.75, 0), Color3.fromRGB(255, 244, 220))
	block(m, Vector3.new(0.9, 0.3, 0.9), CFrame.new(pos + Vector3.new(0, PLAZA_TOP + 10.6, 0)), metal, Enum.Material.Metal)
	CollectionService:AddTag(globe, TownBuilder.LAMP_TAG)
	local light = Instance.new("PointLight")
	light.Range = 26
	light.Brightness = 2.4
	light.Color = CONFIG.LampColor
	light.Shadows = true
	light.Enabled = false
	light.Parent = globe
	CollectionService:AddTag(light, TownBuilder.LIGHT_TAG)
end

-- String of little flags from a to b (both points on the string).
local function bunting(parent: Instance, a: Vector3, b: Vector3, sag: number)
	local m = model(parent, "Bunting")
	local count = math.max(4, math.floor((b - a).Magnitude / 1.6))
	local prev = a
	local flagW, flagH = 1.1, 1.2
	for i = 1, count do
		local t = i / count
		local p = a:Lerp(b, t) - Vector3.new(0, sag * (1 - (2 * t - 1) ^ 2), 0)
		local mid = (p + prev) / 2
		local seg = block(m, Vector3.new(0.08, 0.08, (p - prev).Magnitude), CFrame.lookAt(mid, p), Color3.fromRGB(60, 50, 50))
		seg.CastShadow = false
		if i < count then
			local color = CONFIG.FlagColors[(i - 1) % #CONFIG.FlagColors + 1]
			-- two mirrored wedges make one triangle pointing down
			local right = CFrame.fromMatrix(p + Vector3.new(flagW / 4, -flagH / 2, 0), Vector3.new(0, 0, -1), Vector3.new(0, -1, 0), Vector3.new(-1, 0, 0))
			local left = CFrame.fromMatrix(p + Vector3.new(-flagW / 4, -flagH / 2, 0), Vector3.new(0, 0, 1), Vector3.new(0, -1, 0), Vector3.new(1, 0, 0))
			wedge(m, Vector3.new(0.06, flagH, flagW / 2), right, color, Enum.Material.Fabric).CastShadow = false
			wedge(m, Vector3.new(0.06, flagH, flagW / 2), left, color, Enum.Material.Fabric).CastShadow = false
		end
		prev = p
	end
end

local function tree(parent: Instance, pos: Vector3, s: number)
	local m = model(parent, "Tree")
	cylinder(m, 4 * s, 0.9 * s, pos + Vector3.new(0, PLAZA_TOP + 2 * s, 0), Color3.fromRGB(120, 78, 46), Enum.Material.Wood)
	ball(m, 5.2 * s, pos + Vector3.new(0, PLAZA_TOP + 5.4 * s, 0), Color3.fromRGB(70, 170, 70))
	ball(m, 3.6 * s, pos + Vector3.new(0.9 * s, PLAZA_TOP + 7.4 * s, 0.4 * s), Color3.fromRGB(96, 196, 84))
end

local function planter(parent: Instance, pos: Vector3)
	local m = model(parent, "Planter")
	block(m, Vector3.new(3, 1.4, 3), CFrame.new(pos + Vector3.new(0, PLAZA_TOP + 0.7, 0)), Color3.fromRGB(176, 110, 72), Enum.Material.WoodPlanks)
	block(m, Vector3.new(2.7, 0.2, 2.7), CFrame.new(pos + Vector3.new(0, PLAZA_TOP + 1.42, 0)), Color3.fromRGB(80, 56, 40), Enum.Material.Ground)
	local flowerColors = { Color3.fromRGB(255, 90, 120), Color3.fromRGB(255, 220, 60), Color3.fromRGB(170, 110, 255), Color3.fromRGB(255, 255, 255) }
	for i = 1, 6 do
		local a = i * 1.05
		local r = (i % 2 == 0) and 0.8 or 0.35
		local fp = pos + Vector3.new(math.cos(a) * r, PLAZA_TOP + 1.85, math.sin(a) * r)
		ball(m, 0.55, fp, flowerColors[(i - 1) % #flowerColors + 1])
		ball(m, 0.75, fp - Vector3.new(0, 0.3, 0), Color3.fromRGB(70, 160, 70))
	end
end

local function bench(parent: Instance, pos: Vector3, yaw: number)
	local m = model(parent, "Bench")
	local cf = CFrame.new(pos) * CFrame.Angles(0, yaw, 0)
	local wood = Color3.fromRGB(170, 104, 60)
	local metal = Color3.fromRGB(50, 50, 55)
	block(m, Vector3.new(5, 0.3, 1.5), cf * CFrame.new(0, PLAZA_TOP + 1.6, 0), wood, Enum.Material.WoodPlanks)
	block(m, Vector3.new(5, 1.2, 0.25), cf * CFrame.new(0, PLAZA_TOP + 2.4, 0.7), wood, Enum.Material.WoodPlanks)
	for _, x in ipairs({ -2.1, 2.1 }) do
		block(m, Vector3.new(0.3, 1.5, 1.4), cf * CFrame.new(x, PLAZA_TOP + 0.75, 0), metal, Enum.Material.Metal)
	end
end

local function scenery(town: Instance)
	local m = model(town, "Scenery")
	for _, p in ipairs({ Vector3.new(-12, 0, 7), Vector3.new(12, 0, 7), Vector3.new(-12, 0, -12), Vector3.new(12, 0, -12), Vector3.new(9.5, 0, -3) }) do
		lamp(m, p)
	end
	bunting(m, Vector3.new(-12, PLAZA_TOP + 9.1, 7), Vector3.new(12, PLAZA_TOP + 9.1, 7), 1.4)
	bunting(m, Vector3.new(-12, PLAZA_TOP + 9.1, -12), Vector3.new(12, PLAZA_TOP + 9.1, -12), 1.2)
	for _, t in ipairs({
		{ Vector3.new(-22, 0, -28), 1.1 },
		{ Vector3.new(22, 0, -28), 1.0 },
		{ Vector3.new(-26, 0, 12), 1.2 },
		{ Vector3.new(26, 0, 12), 1.1 },
		{ Vector3.new(-20, 0, 30), 1.0 },
		{ Vector3.new(20, 0, 30), 1.15 },
	}) do
		tree(m, t[1], t[2])
	end
	for _, p in ipairs({ Vector3.new(-31, 0, -31), Vector3.new(31, 0, -31), Vector3.new(-31, 0, 31), Vector3.new(31, 0, 31), Vector3.new(-16, 0, -2), Vector3.new(16, 0, -2) }) do
		planter(m, p)
	end
	bench(m, Vector3.new(-11, 0, CONFIG.FountainZ - 1), math.rad(90))
	bench(m, Vector3.new(11, 0, CONFIG.FountainZ - 1), math.rad(-90))

	-- far hills on the horizon
	for _, h in ipairs({
		{ Vector3.new(-120, -45, -260), 150 },
		{ Vector3.new(90, -55, -280), 170 },
		{ Vector3.new(0, -70, -330), 190 },
		{ Vector3.new(-260, -50, 40), 160 },
		{ Vector3.new(260, -50, -20), 160 },
	}) do
		local hill = ball(m, h[2], h[1], Color3.fromRGB(88, 170, 80))
		hill.CanCollide = false
		hill.CastShadow = false
	end

	local terrain = workspace:FindFirstChildOfClass("Terrain")
	if terrain then
		local clouds = terrain:FindFirstChildOfClass("Clouds")
		if not clouds then
			clouds = Instance.new("Clouds")
			clouds.Parent = terrain
		end
		clouds.Cover = 0.55
		clouds.Density = 0.55
	end
end

-----------------------------------------------------------------------
-- public
-----------------------------------------------------------------------
function TownBuilder.build(): Folder
	local old = workspace:FindFirstChild("HussTown")
	if old then
		old:Destroy()
	end
	local town = Instance.new("Folder")
	town.Name = "HussTown"
	ground(town)
	plaza(town)
	banner(town)
	fountain(town)
	shops(town)
	scenery(town)
	town:SetAttribute("Ready", true)
	town.Parent = workspace
	return town
end

return TownBuilder
