--[[
=======================================================================
  Props                                                (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Props
  Used by:        Director (client)
=======================================================================
  Swords (Fire, Ice, Lightning, Mud, Stone), the dragon eye, mud and
  goo splats, sparkle bursts, the slime and the lightning zap.
  Every sword is a Model whose PrimaryPart is "Handle"; the blade
  points along the Handle's +Y axis.
--]]

local Debris = game:GetService("Debris")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local CONFIG = {
	SPARKLE_TEXTURE = "rbxasset://textures/particles/sparkles_main.dds",
	SMOKE_TEXTURE = "rbxasset://textures/particles/smoke_main.dds",
	FIRE_TEXTURE = "rbxasset://textures/particles/fire_main.dds",
	EyeColor = Color3.fromRGB(255, 120, 0),
	EyeCenterColor = Color3.fromRGB(255, 226, 60),
	MudColor = Color3.fromRGB(104, 68, 38),
	GooColor = Color3.fromRGB(110, 225, 90),
}

-- Looks of each sword. Blade sizes are in studs.
local KINDS: { [string]: { [string]: any } } = {
	Fire = {
		Blade = Color3.fromRGB(255, 96, 24), BladeMat = Enum.Material.Neon,
		Guard = Color3.fromRGB(255, 196, 46), GuardMat = Enum.Material.Metal,
		Handle = Color3.fromRGB(90, 30, 20), Width = 0.55, Length = 3.3,
		Glow = Color3.fromRGB(255, 140, 40),
	},
	Ice = {
		Blade = Color3.fromRGB(160, 228, 255), BladeMat = Enum.Material.Ice,
		Guard = Color3.fromRGB(230, 245, 255), GuardMat = Enum.Material.Metal,
		Handle = Color3.fromRGB(40, 80, 140), Width = 0.55, Length = 3.3,
		Glow = Color3.fromRGB(120, 210, 255),
	},
	Lightning = {
		Blade = Color3.fromRGB(255, 226, 40), BladeMat = Enum.Material.Neon,
		Guard = Color3.fromRGB(40, 40, 50), GuardMat = Enum.Material.Metal,
		Handle = Color3.fromRGB(25, 25, 30), Width = 0.5, Length = 3.4,
		Glow = Color3.fromRGB(255, 236, 90),
	},
	Mud = {
		Blade = Color3.fromRGB(104, 68, 38), BladeMat = Enum.Material.Mud,
		Guard = Color3.fromRGB(86, 58, 34), GuardMat = Enum.Material.Wood,
		Handle = Color3.fromRGB(60, 40, 26), Width = 0.72, Length = 3.2,
		Glow = nil,
	},
	Stone = {
		Blade = Color3.fromRGB(150, 150, 158), BladeMat = Enum.Material.Slate,
		Guard = Color3.fromRGB(110, 110, 118), GuardMat = Enum.Material.Rock,
		Handle = Color3.fromRGB(70, 50, 34), Width = 0.78, Length = 3.3,
		Glow = Color3.fromRGB(200, 220, 255),
	},
}

local Props = {}
Props.CONFIG = CONFIG
Props.KINDS = KINDS

local fxParent: Instance = workspace
function Props.setFxParent(folder: Instance)
	fxParent = folder
end

-----------------------------------------------------------------------
-- helpers
-----------------------------------------------------------------------
local function looseFlags(p: BasePart)
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.Massless = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
end

local function weld(a: BasePart, b: BasePart)
	local w = Instance.new("WeldConstraint")
	w.Part0 = a
	w.Part1 = b
	w.Parent = b
end

local function seq(a: number, b: number): NumberSequence
	return NumberSequence.new({ NumberSequenceKeypoint.new(0, a), NumberSequenceKeypoint.new(1, b) })
end

local function tween(inst: Instance, time: number, goal: { [string]: any }, style: Enum.EasingStyle?, dir: Enum.EasingDirection?): Tween
	local tw = TweenService:Create(inst, TweenInfo.new(time, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), goal)
	tw:Play()
	return tw
end

local function anchorPart(pos: Vector3): Part
	local p = Instance.new("Part")
	p.Anchored = true
	p.Transparency = 1
	p.Size = Vector3.new(0.2, 0.2, 0.2)
	p.CFrame = CFrame.new(pos)
	looseFlags(p)
	p.Parent = fxParent
	return p
end

-- Invisible anchor in the world (for a comic word floating in the air).
function Props.marker(pos: Vector3): Part
	local p = anchorPart(pos)
	Debris:AddItem(p, 4)
	return p
end

-----------------------------------------------------------------------
-- sparkle / dust bursts
-----------------------------------------------------------------------
function Props.burst(pos: Vector3, color: Color3, count: number?, opts: { [string]: any }?)
	local o = opts or {}
	local p = anchorPart(pos)
	local e = Instance.new("ParticleEmitter")
	e.Enabled = false
	e.Texture = o.texture or CONFIG.SPARKLE_TEXTURE
	e.Color = ColorSequence.new(color)
	e.LightEmission = o.lightEmission or 1
	e.Size = seq(o.size or 0.6, 0)
	e.Speed = NumberRange.new(o.speedMin or 6, o.speedMax or 14)
	e.SpreadAngle = Vector2.new(180, 180)
	e.Lifetime = NumberRange.new(o.lifeMin or 0.4, o.lifeMax or 0.9)
	e.Drag = o.drag or 3
	e.Acceleration = o.accel or Vector3.zero
	e.RotSpeed = NumberRange.new(-200, 200)
	e.Rotation = NumberRange.new(0, 360)
	e.Transparency = seq(0, 1)
	e.Parent = p
	e:Emit(count or 30)
	Debris:AddItem(p, 3)
end

-----------------------------------------------------------------------
-- swords
-----------------------------------------------------------------------
local function swordPart(m: Model, name: string, class: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material): BasePart
	local p: BasePart
	if class == "WedgePart" then
		p = Instance.new("WedgePart")
	else
		p = Instance.new("Part")
	end
	p.Name = name
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material
	looseFlags(p)
	p.Parent = m
	return p
end

local function startLightning(m: Model, blade: BasePart, spec: { [string]: any })
	local half = blade.Size.Y / 2
	local beams = {}
	for i = 1, 2 do
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(0, -half + 0.2, 0)
		a0.Parent = blade
		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(0, half + 0.4, 0)
		a1.Parent = blade
		local beam = Instance.new("Beam")
		beam.Attachment0 = a0
		beam.Attachment1 = a1
		beam.Color = ColorSequence.new(Color3.fromRGB(255, 255, 200))
		beam.LightEmission = 1
		beam.Width0 = 0.12
		beam.Width1 = 0.06
		beam.Segments = 12
		beam.FaceCamera = true
		beam.Transparency = seq(0.1, 0.3)
		beam.Parent = blade
		beams[i] = beam
	end
	local light = blade:FindFirstChild("Glow")
	local acc = 0
	local conn = RunService.Heartbeat:Connect(function(dt)
		acc += dt
		if acc < 0.06 then
			return
		end
		acc = 0
		for _, beam in ipairs(beams) do
			beam.CurveSize0 = math.random(-10, 10) / 10
			beam.CurveSize1 = math.random(-10, 10) / 10
			beam.Enabled = math.random() > 0.25
		end
		if light and light:IsA("PointLight") then
			light.Brightness = 1.2 + math.random() * 2.2
		end
	end)
	m.Destroying:Connect(function()
		conn:Disconnect()
	end)
end

local function startDrips(m: Model)
	local acc = 0
	local conn = RunService.Heartbeat:Connect(function(dt)
		if not m:GetAttribute("Drips") or not m:IsDescendantOf(workspace) then
			return
		end
		acc += dt
		if acc < 0.26 then
			return
		end
		acc = 0
		local handle = m.PrimaryPart
		if not handle then
			return
		end
		local tipY = (m:GetAttribute("TipY") :: number?) or 4
		local w = (m:GetAttribute("BladeWidth") :: number?) or 0.7
		-- drip from whichever point of the sword is lowest right now
		local candidates = {
			handle.CFrame * Vector3.new(0, tipY - 0.25, 0),
			handle.CFrame * Vector3.new(-w / 2, 1.2 + math.random() * (tipY - 1.6), 0),
			handle.CFrame * Vector3.new(w / 2, 1.2 + math.random() * (tipY - 1.6), 0),
		}
		local best = candidates[1]
		for _, c in ipairs(candidates) do
			if c.Y < best.Y then
				best = c
			end
		end
		local drop = Instance.new("Part")
		drop.Shape = Enum.PartType.Ball
		drop.Size = Vector3.new(0.13, 0.13, 0.13)
		drop.Color = CONFIG.MudColor
		drop.Material = Enum.Material.SmoothPlastic
		drop.CFrame = CFrame.new(best)
		looseFlags(drop)
		drop.Massless = false
		drop.Parent = fxParent
		Debris:AddItem(drop, 1.2)
	end)
	m.Destroying:Connect(function()
		conn:Disconnect()
	end)
end

local function addGlow(blade: BasePart, color: Color3, range: number, brightness: number)
	local light = Instance.new("PointLight")
	light.Name = "Glow"
	light.Color = color
	light.Range = range
	light.Brightness = brightness
	light.Shadows = false
	light.Parent = blade
end

local function addFx(m: Model, kind: string, blade: BasePart, spec: { [string]: any })
	if kind == "Fire" then
		local fire = Instance.new("Fire")
		fire.Size = 3
		fire.Heat = 7
		fire.Color = Color3.fromRGB(255, 120, 20)
		fire.SecondaryColor = Color3.fromRGB(255, 220, 80)
		fire.Parent = blade
		local embers = Instance.new("ParticleEmitter")
		embers.Name = "Embers"
		embers.Texture = CONFIG.SPARKLE_TEXTURE
		embers.Color = ColorSequence.new(Color3.fromRGB(255, 170, 60))
		embers.LightEmission = 1
		embers.Size = seq(0.25, 0)
		embers.Speed = NumberRange.new(1, 3)
		embers.SpreadAngle = Vector2.new(30, 30)
		embers.Acceleration = Vector3.new(0, 6, 0)
		embers.Lifetime = NumberRange.new(0.6, 1.1)
		embers.Rate = 18
		embers.Parent = blade
		addGlow(blade, spec.Glow, 14, 2.2)
	elseif kind == "Ice" then
		local core = swordPart(m, "Core", "Part", Vector3.new(spec.Width * 0.22, spec.Length * 0.9, 0.16), blade.CFrame, Color3.fromRGB(200, 245, 255), Enum.Material.Neon)
		weld(blade, core)
		local frost = Instance.new("ParticleEmitter")
		frost.Name = "Frost"
		frost.Texture = CONFIG.SPARKLE_TEXTURE
		frost.Color = ColorSequence.new(Color3.fromRGB(190, 240, 255))
		frost.LightEmission = 0.8
		frost.Size = seq(0.3, 0)
		frost.Speed = NumberRange.new(0.3, 1)
		frost.SpreadAngle = Vector2.new(180, 180)
		frost.Lifetime = NumberRange.new(0.8, 1.4)
		frost.Rate = 14
		frost.Parent = blade
		addGlow(blade, spec.Glow, 12, 1.8)
	elseif kind == "Lightning" then
		local sparks = Instance.new("ParticleEmitter")
		sparks.Name = "Sparks"
		sparks.Texture = CONFIG.SPARKLE_TEXTURE
		sparks.Color = ColorSequence.new(Color3.fromRGB(255, 240, 120))
		sparks.LightEmission = 1
		sparks.Size = seq(0.3, 0)
		sparks.Speed = NumberRange.new(4, 9)
		sparks.SpreadAngle = Vector2.new(180, 180)
		sparks.Drag = 6
		sparks.Lifetime = NumberRange.new(0.15, 0.35)
		sparks.Rate = 40
		sparks.Parent = blade
		addGlow(blade, spec.Glow, 13, 2)
		startLightning(m, blade, spec)
	elseif kind == "Mud" then
		local blobs = {
			Vector3.new(-0.2, -0.6, -0.1), Vector3.new(0.22, 0.4, 0.1), Vector3.new(-0.15, 1.1, 0.09), Vector3.new(0.1, -1.2, -0.09),
		}
		for i, offset in ipairs(blobs) do
			local b = swordPart(m, "MudBlob", "Part", Vector3.new(0.3, 0.3, 0.3) * (0.8 + (i % 2) * 0.4), blade.CFrame * CFrame.new(offset), Color3.fromRGB(88, 56, 30), Enum.Material.Mud) :: Part
			b.Shape = Enum.PartType.Ball
			weld(blade, b)
		end
		m:SetAttribute("Drips", true)
		startDrips(m)
	elseif kind == "Stone" then
		addGlow(blade, spec.Glow, 8, 0.8)
	end
end

local function trail(m: Model, blade: BasePart, color: Color3)
	local a0 = Instance.new("Attachment")
	a0.Name = "TrailA"
	a0.Position = Vector3.new(0, -blade.Size.Y / 2, 0)
	a0.Parent = blade
	local a1 = Instance.new("Attachment")
	a1.Name = "TrailB"
	a1.Position = Vector3.new(0, blade.Size.Y / 2, 0)
	a1.Parent = blade
	local t = Instance.new("Trail")
	t.Name = "FallTrail"
	t.Attachment0 = a0
	t.Attachment1 = a1
	t.Color = ColorSequence.new(color)
	t.LightEmission = 1
	t.Lifetime = 0.25
	t.Transparency = seq(0.2, 1)
	t.Enabled = false
	t.Parent = blade
end

function Props.sword(kind: string): Model
	local spec = KINDS[kind] or KINDS.Mud
	local m = Instance.new("Model")
	m.Name = kind .. "Sword"
	m:SetAttribute("Kind", kind)
	local origin = CFrame.new()
	local handle = swordPart(m, "Handle", "Part", Vector3.new(0.3, 1.15, 0.3), origin, spec.Handle, Enum.Material.Fabric)
	handle.Anchored = true
	m.PrimaryPart = handle

	local function add(name: string, class: string, size: Vector3, localCF: CFrame, color: Color3, material: Enum.Material): BasePart
		local p = swordPart(m, name, class, size, origin * localCF, color, material)
		weld(handle, p)
		return p
	end

	local bw, bl, th = spec.Width, spec.Length, 0.16
	add("Pommel", "Part", Vector3.new(0.44, 0.34, 0.44), CFrame.new(0, -0.72, 0), spec.Guard, spec.GuardMat)
	add("Guard", "Part", Vector3.new(bw + 0.95, 0.28, 0.44), CFrame.new(0, 0.7, 0), spec.Guard, spec.GuardMat)
	local blade = add("Blade", "Part", Vector3.new(bw, bl, th), CFrame.new(0, 0.84 + bl / 2, 0), spec.Blade, spec.BladeMat)
	local top = 0.84 + bl
	local tl = bw * 0.9
	-- the point: two wedges side by side
	add("TipL", "WedgePart", Vector3.new(th, tl, bw / 2), CFrame.fromMatrix(Vector3.new(-bw / 4, top + tl / 2, 0), Vector3.new(0, 0, -1), Vector3.new(0, 1, 0), Vector3.new(1, 0, 0)), spec.Blade, spec.BladeMat)
	add("TipR", "WedgePart", Vector3.new(th, tl, bw / 2), CFrame.fromMatrix(Vector3.new(bw / 4, top + tl / 2, 0), Vector3.new(0, 0, 1), Vector3.new(0, 1, 0), Vector3.new(-1, 0, 0)), spec.Blade, spec.BladeMat)

	m:SetAttribute("TipY", top + tl)
	m:SetAttribute("BladeWidth", bw)
	trail(m, blade, spec.Glow or Color3.fromRGB(150, 110, 70))
	addFx(m, kind, blade, spec)
	return m
end

function Props.setTrail(m: Model, on: boolean)
	local blade = m:FindFirstChild("Blade")
	local t = blade and blade:FindFirstChild("FallTrail")
	if t and t:IsA("Trail") then
		t.Enabled = on
	end
end

-- Flash of light + sparkles when a sword lands in a hand.
function Props.glowBurst(m: Model)
	local blade = m:FindFirstChild("Blade")
	if not (blade and blade:IsA("BasePart")) then
		return
	end
	local kind = m:GetAttribute("Kind") :: string?
	local spec = KINDS[kind or "Mud"] or KINDS.Mud
	local color = spec.Glow or Color3.fromRGB(255, 255, 255)
	Props.burst(blade.Position, color, 40, { size = 0.7, speedMin = 5, speedMax = 13 })
	local light = blade:FindFirstChild("Glow")
	if light and light:IsA("PointLight") then
		local normal = light.Brightness
		light.Brightness = 9
		tween(light, 0.6, { Brightness = normal })
	end
end

-- Swap a sword's look to another kind (Mud -> Stone). Mud flies off.
function Props.upgrade(m: Model, toKind: string)
	local spec = KINDS[toKind]
	local blade = m:FindFirstChild("Blade")
	if not spec or not (blade and blade:IsA("BasePart")) then
		return
	end
	m:SetAttribute("Drips", false)
	for i = 1, 14 do
		local chunk = Instance.new("Part")
		chunk.Size = Vector3.new(0.25, 0.18, 0.25) * (0.7 + math.random() * 0.8)
		chunk.Color = CONFIG.MudColor
		chunk.Material = Enum.Material.Mud
		chunk.CFrame = blade.CFrame * CFrame.new((math.random() - 0.5) * blade.Size.X, (math.random() - 0.5) * blade.Size.Y, 0)
		looseFlags(chunk)
		chunk.Massless = false
		chunk.CanCollide = true
		chunk.Parent = fxParent
		chunk.AssemblyLinearVelocity = Vector3.new((math.random() - 0.5) * 30, 12 + math.random() * 14, (math.random() - 0.5) * 30)
		Debris:AddItem(chunk, 3 + i * 0.05)
	end
	for _, d in ipairs(m:GetChildren()) do
		if d.Name == "MudBlob" then
			d:Destroy()
		end
	end
	for _, name in ipairs({ "Blade", "TipL", "TipR" }) do
		local p = m:FindFirstChild(name)
		if p and p:IsA("BasePart") then
			p.Color = spec.Blade
			p.Material = spec.BladeMat
		end
	end
	for _, name in ipairs({ "Guard", "Pommel" }) do
		local p = m:FindFirstChild(name)
		if p and p:IsA("BasePart") then
			p.Color = spec.Guard
			p.Material = spec.GuardMat
		end
	end
	m:SetAttribute("Kind", toKind)
	if not blade:FindFirstChild("Glow") and spec.Glow then
		addGlow(blade, spec.Glow, 10, 1)
	end
	Props.burst(blade.Position, Color3.fromRGB(230, 230, 240), 60, { size = 0.8, speedMin = 8, speedMax = 18, lightEmission = 0.4 })
	Props.glowBurst(m)
end

-----------------------------------------------------------------------
-- the dragon eye (two SurfaceGuis, one on each side of the blade)
-----------------------------------------------------------------------
export type Eye = {
	open: (time: number?) -> (),
	close: (time: number?) -> (),
	blink: () -> (),
	glow: (level: number, time: number?) -> (),
}

function Props.dragonEye(m: Model): Eye?
	local blade = m:FindFirstChild("Blade")
	if not (blade and blade:IsA("BasePart")) then
		return nil
	end
	local existing = m:GetAttribute("EyeBuilt")
	local eyes = {}
	if not existing then
		for _, face in ipairs({ Enum.NormalId.Front, Enum.NormalId.Back }) do
			local gui = Instance.new("SurfaceGui")
			gui.Name = "DragonEye"
			gui.Face = face
			gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
			gui.PixelsPerStud = 260
			gui.LightInfluence = 0
			gui.Brightness = 2.5
			gui.Parent = blade

			local halo = Instance.new("Frame")
			halo.Name = "Halo"
			halo.AnchorPoint = Vector2.new(0.5, 0.5)
			halo.Position = UDim2.fromScale(0.5, 0.3)
			halo.Size = UDim2.fromScale(1, 0)
			halo.BackgroundColor3 = CONFIG.EyeColor
			halo.BackgroundTransparency = 0.55
			halo.BorderSizePixel = 0
			halo.Parent = gui
			local hc = Instance.new("UICorner")
			hc.CornerRadius = UDim.new(0.5, 0)
			hc.Parent = halo

			local eye = Instance.new("Frame")
			eye.Name = "Eye"
			eye.AnchorPoint = Vector2.new(0.5, 0.5)
			eye.Position = UDim2.fromScale(0.5, 0.3)
			eye.Size = UDim2.fromScale(0.86, 0)
			eye.BackgroundColor3 = Color3.new(1, 1, 1)
			eye.BorderSizePixel = 0
			eye.ClipsDescendants = true
			eye.ZIndex = 2
			eye.Parent = gui
			local ec = Instance.new("UICorner")
			ec.CornerRadius = UDim.new(0.5, 0)
			ec.Parent = eye
			local grad = Instance.new("UIGradient")
			grad.Rotation = 90
			grad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, CONFIG.EyeColor),
				ColorSequenceKeypoint.new(0.5, CONFIG.EyeCenterColor),
				ColorSequenceKeypoint.new(1, CONFIG.EyeColor),
			})
			grad.Parent = eye

			local pupil = Instance.new("Frame")
			pupil.Name = "Pupil"
			pupil.AnchorPoint = Vector2.new(0.5, 0.5)
			pupil.Position = UDim2.fromScale(0.5, 0.5)
			pupil.Size = UDim2.fromScale(0.3, 0.92)
			pupil.BackgroundColor3 = Color3.fromRGB(15, 5, 0)
			pupil.BorderSizePixel = 0
			pupil.ZIndex = 3
			pupil.Parent = eye
			local pc = Instance.new("UICorner")
			pc.CornerRadius = UDim.new(0.5, 0)
			pc.Parent = pupil

			local glint = Instance.new("Frame")
			glint.Name = "Glint"
			glint.AnchorPoint = Vector2.new(0.5, 0.5)
			glint.Position = UDim2.fromScale(0.64, 0.3)
			glint.Size = UDim2.fromScale(0.09, 0.2)
			glint.BackgroundColor3 = Color3.new(1, 1, 1)
			glint.BorderSizePixel = 0
			glint.ZIndex = 4
			glint.Parent = eye
			local gc = Instance.new("UICorner")
			gc.CornerRadius = UDim.new(0.5, 0)
			gc.Parent = glint
		end
		local light = Instance.new("PointLight")
		light.Name = "EyeLight"
		light.Color = CONFIG.EyeColor
		light.Range = 0
		light.Brightness = 0
		light.Shadows = false
		light.Parent = blade
		m:SetAttribute("EyeBuilt", true)
	end
	for _, gui in ipairs(blade:GetChildren()) do
		if gui:IsA("SurfaceGui") and gui.Name == "DragonEye" then
			table.insert(eyes, gui)
		end
	end
	local light = blade:FindFirstChild("EyeLight") :: PointLight

	local OPEN_H = 0.13
	local function each(fn: (Frame, Frame, Frame) -> ())
		for _, gui in ipairs(eyes) do
			local eye = gui:FindFirstChild("Eye") :: Frame
			local halo = gui:FindFirstChild("Halo") :: Frame
			local pupil = eye and eye:FindFirstChild("Pupil") :: Frame
			if eye and halo and pupil then
				fn(eye, halo, pupil)
			end
		end
	end

	local api = {}
	function api.open(time: number?)
		local t = time or 0.5
		each(function(eye, halo, pupil)
			if t <= 0 then
				eye.Size = UDim2.fromScale(0.86, OPEN_H)
				halo.Size = UDim2.fromScale(1.05, OPEN_H * 1.7)
				pupil.Size = UDim2.fromScale(0.13, 0.92)
			else
				tween(eye, t, { Size = UDim2.fromScale(0.86, OPEN_H) }, Enum.EasingStyle.Back)
				tween(halo, t * 1.4, { Size = UDim2.fromScale(1.05, OPEN_H * 1.7) }, Enum.EasingStyle.Quad)
				pupil.Size = UDim2.fromScale(0.34, 0.92)
				tween(pupil, t * 2.2, { Size = UDim2.fromScale(0.13, 0.92) }, Enum.EasingStyle.Quad)
			end
		end)
		if light then
			if t <= 0 then
				light.Range = 10
				light.Brightness = 3
			else
				tween(light, t * 1.5, { Range = 10, Brightness = 3 })
			end
		end
	end
	function api.close(time: number?)
		local t = time or 0.3
		each(function(eye, halo, _pupil)
			tween(eye, t, { Size = UDim2.fromScale(0.86, 0) })
			tween(halo, t, { Size = UDim2.fromScale(1, 0) })
		end)
		if light then
			tween(light, t, { Range = 0, Brightness = 0 })
		end
	end
	function api.blink()
		each(function(eye, _halo, _pupil)
			local down = tween(eye, 0.07, { Size = UDim2.fromScale(0.86, 0.005) }, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			down.Completed:Once(function()
				tween(eye, 0.12, { Size = UDim2.fromScale(0.86, OPEN_H) }, Enum.EasingStyle.Back)
			end)
		end)
	end
	function api.glow(level: number, time: number?)
		local t = time or 0.4
		if light then
			tween(light, t, { Range = 6 + level * 4, Brightness = 1 + level * 2 })
		end
		for _, gui in ipairs(eyes) do
			tween(gui, t, { Brightness = 1.5 + level })
		end
	end
	return api
end

-----------------------------------------------------------------------
-- splats
-----------------------------------------------------------------------
local function splat(groundPos: Vector3, color: Color3, material: Enum.Material, size: number)
	local puddle = Instance.new("Part")
	puddle.Shape = Enum.PartType.Cylinder
	puddle.Size = Vector3.new(0.08, 0.5, 0.5)
	puddle.CFrame = CFrame.new(groundPos + Vector3.new(0, 0.05, 0)) * CFrame.Angles(0, 0, math.rad(90))
	puddle.Color = color
	puddle.Material = material
	puddle.Anchored = true
	looseFlags(puddle)
	puddle.Parent = fxParent
	tween(puddle, 0.35, { Size = Vector3.new(0.08, size, size) }, Enum.EasingStyle.Back)

	for i = 1, 12 do
		local chunk = Instance.new("Part")
		chunk.Shape = Enum.PartType.Ball
		local d = 0.2 + math.random() * 0.3
		chunk.Size = Vector3.new(d, d, d)
		chunk.Color = color
		chunk.Material = material
		chunk.CFrame = CFrame.new(groundPos + Vector3.new(0, 0.4, 0))
		looseFlags(chunk)
		chunk.Massless = false
		chunk.CanCollide = true
		chunk.Parent = fxParent
		local a = math.random() * math.pi * 2
		local sp = 10 + math.random() * 12
		chunk.AssemblyLinearVelocity = Vector3.new(math.cos(a) * sp, 14 + math.random() * 12, math.sin(a) * sp)
		Debris:AddItem(chunk, 4 + i * 0.05)
	end
	Props.burst(groundPos + Vector3.new(0, 0.5, 0), color, 30, {
		texture = CONFIG.SMOKE_TEXTURE,
		size = 0.9,
		speedMin = 8,
		speedMax = 16,
		lightEmission = 0,
		accel = Vector3.new(0, -40, 0),
		drag = 1,
	})
	return puddle
end

function Props.mudSplat(groundPos: Vector3)
	return splat(groundPos, CONFIG.MudColor, Enum.Material.Mud, 5)
end

function Props.gooSplat(groundPos: Vector3)
	return splat(groundPos, CONFIG.GooColor, Enum.Material.SmoothPlastic, 8)
end

-----------------------------------------------------------------------
-- slime (Part 2)
-----------------------------------------------------------------------
function Props.slime(size: number): Model
	local m = Instance.new("Model")
	m.Name = "Slime"
	local body = Instance.new("Part")
	body.Name = "Body"
	body.Size = Vector3.new(size, size * 0.8, size)
	body.Color = CONFIG.GooColor
	body.Material = Enum.Material.SmoothPlastic
	body.Transparency = 0.15
	body.Reflectance = 0.1
	body.Anchored = true
	looseFlags(body)
	body.Parent = m
	local mesh = Instance.new("SpecialMesh")
	mesh.MeshType = Enum.MeshType.Sphere
	mesh.Parent = body
	m.PrimaryPart = body

	local core = Instance.new("Part")
	core.Shape = Enum.PartType.Ball
	core.Size = Vector3.new(size * 0.35, size * 0.35, size * 0.35)
	core.CFrame = body.CFrame * CFrame.new(0, -size * 0.05, 0)
	core.Color = Color3.fromRGB(60, 160, 50)
	core.Material = Enum.Material.Neon
	looseFlags(core)
	core.Parent = m
	weld(body, core)

	for _, side in ipairs({ -1, 1 }) do
		local eye = Instance.new("Part")
		eye.Shape = Enum.PartType.Ball
		eye.Size = Vector3.new(size * 0.16, size * 0.16, size * 0.16)
		eye.CFrame = body.CFrame * CFrame.new(side * size * 0.18, size * 0.12, -size * 0.45)
		eye.Color = Color3.fromRGB(15, 15, 20)
		looseFlags(eye)
		eye.Parent = m
		weld(body, eye)
		local shine = Instance.new("Part")
		shine.Shape = Enum.PartType.Ball
		shine.Size = Vector3.new(size * 0.05, size * 0.05, size * 0.05)
		shine.CFrame = eye.CFrame * CFrame.new(size * 0.03, size * 0.04, -size * 0.06)
		shine.Color = Color3.new(1, 1, 1)
		shine.Material = Enum.Material.Neon
		looseFlags(shine)
		shine.Parent = m
		weld(body, shine)
	end
	local mouth = Instance.new("Part")
	mouth.Size = Vector3.new(size * 0.3, size * 0.06, size * 0.05)
	mouth.CFrame = body.CFrame * CFrame.new(0, -size * 0.08, -size * 0.47)
	mouth.Color = Color3.fromRGB(20, 40, 20)
	looseFlags(mouth)
	mouth.Parent = m
	weld(body, mouth)
	return m
end

-- Squash-and-stretch the slime body (1 = normal).
function Props.squash(m: Model, sx: number, sy: number, time: number)
	local body = m.PrimaryPart
	local mesh = body and body:FindFirstChildOfClass("SpecialMesh")
	if mesh then
		tween(mesh, time, { Scale = Vector3.new(sx, sy, sx) }, Enum.EasingStyle.Quad)
	end
end

-----------------------------------------------------------------------
-- lightning zap between two points (Part 2)
-----------------------------------------------------------------------
function Props.zap(from: BasePart, toPos: Vector3, time: number)
	local target = anchorPart(toPos)
	local a0 = Instance.new("Attachment")
	a0.Parent = from
	local a1 = Instance.new("Attachment")
	a1.Parent = target
	local beams = {}
	for i = 1, 3 do
		local b = Instance.new("Beam")
		b.Attachment0 = a0
		b.Attachment1 = a1
		b.Color = ColorSequence.new(Color3.fromRGB(255, 250, 170))
		b.LightEmission = 1
		b.Width0 = 0.35
		b.Width1 = 0.2
		b.Segments = 16
		b.FaceCamera = true
		b.Parent = target
		beams[i] = b
	end
	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(255, 240, 140)
	light.Range = 16
	light.Brightness = 4
	light.Parent = target
	local elapsed = 0
	local conn
	conn = RunService.Heartbeat:Connect(function(dt)
		elapsed += dt
		for _, b in ipairs(beams) do
			b.CurveSize0 = (math.random() - 0.5) * 5
			b.CurveSize1 = (math.random() - 0.5) * 5
		end
		if elapsed >= time then
			conn:Disconnect()
			a0:Destroy()
			target:Destroy()
		end
	end)
	return conn
end

return Props
