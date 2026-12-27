--[[
=======================================================================
  Cast                                                 (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Cast
  Used by:        HussServer (server only)
=======================================================================
  Builds one character model per actor and stores them as templates in
  ReplicatedStorage > HussActors. The client clones these templates, so
  every take starts from a fresh copy.
    - "Huss": your own avatar (Players:CreateHumanoidModelFromUserId or,
      with ForceR15, your outfit rebuilt as R15).
    - FireKid, IceKid, Rex and CrowdN: built from HumanoidDescription.
--]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(script.Parent:WaitForChild("Config"))

local CONFIG = {
	FolderName = "HussActors",
	WaitForPlayerSeconds = 20, -- how long to wait for a player when UserId = 0
}

local Cast = {}
Cast.CONFIG = CONFIG

-----------------------------------------------------------------------
-- building models
-----------------------------------------------------------------------
local function fromDescription(desc: HumanoidDescription, rig: Enum.HumanoidRigType): Model?
	-- Newer API first, then the classic one.
	local ok, result = pcall(function()
		return Players:CreateHumanoidModelFromDescriptionAsync(desc, rig)
	end)
	if ok and result then
		return result
	end
	ok, result = pcall(function()
		return Players:CreateHumanoidModelFromDescription(desc, rig)
	end)
	if ok and result then
		return result
	end
	warn("[HussTown] Could not build a character from a description:", result)
	return nil
end

local function fromUserId(userId: number): Model?
	local ok, result = pcall(function()
		return Players:CreateHumanoidModelFromUserIdAsync(userId)
	end)
	if ok and result then
		return result
	end
	ok, result = pcall(function()
		return Players:CreateHumanoidModelFromUserId(userId)
	end)
	if ok and result then
		return result
	end
	warn("[HussTown] Could not load the avatar of UserId", userId, result)
	return nil
end

local function descriptionOf(userId: number): HumanoidDescription?
	local ok, result = pcall(function()
		return Players:GetHumanoidDescriptionFromUserIdAsync(userId)
	end)
	if ok and result then
		return result
	end
	ok, result = pcall(function()
		return Players:GetHumanoidDescriptionFromUserId(userId)
	end)
	if ok and result then
		return result
	end
	warn("[HussTown] Could not read the outfit of UserId", userId, result)
	return nil
end

local function colorDescription(skin: Color3, shirt: Color3, pants: Color3): HumanoidDescription
	local d = Instance.new("HumanoidDescription")
	d.HeadColor = skin
	d.TorsoColor = shirt
	d.LeftArmColor = shirt
	d.RightArmColor = shirt
	d.LeftLegColor = pants
	d.RightLegColor = pants
	d.BodyTypeScale = 0
	d.ProportionScale = 0
	return d
end

-- Short sleeves: lower arms and hands in skin color (R15 only).
local function skinHands(m: Model, skin: Color3)
	for _, name in ipairs({ "LeftLowerArm", "RightLowerArm", "LeftHand", "RightHand" }) do
		local p = m:FindFirstChild(name)
		if p and p:IsA("BasePart") then
			p.Color = skin
		end
	end
end

local function ensureFace(m: Model)
	local head = m:FindFirstChild("Head")
	if head and head:IsA("BasePart") then
		if not head:FindFirstChildOfClass("Decal") and not head:FindFirstChildOfClass("FaceControls") then
			local face = Instance.new("Decal")
			face.Name = "face"
			face.Texture = "rbxasset://textures/face.png"
			face.Face = Enum.NormalId.Front
			face.Parent = head
		end
	end
end

-----------------------------------------------------------------------
-- little accessories made from parts (welded to the head)
-----------------------------------------------------------------------
local function headFrame(head: BasePart): (CFrame, Vector3)
	-- Returns the head center CFrame and an estimate of its size.
	local center = head.CFrame
	local size = Vector3.new(1.2, 1.2, 1.2)
	local faceCenter = head:FindFirstChild("FaceCenterAttachment")
	local faceFront = head:FindFirstChild("FaceFrontAttachment")
	local hat = head:FindFirstChild("HatAttachment")
	if faceCenter and faceCenter:IsA("Attachment") then
		center = CFrame.new(faceCenter.WorldPosition) * head.CFrame.Rotation
		if faceFront and faceFront:IsA("Attachment") and hat and hat:IsA("Attachment") then
			local depth = (faceFront.WorldPosition - faceCenter.WorldPosition).Magnitude * 2
			local height = (hat.WorldPosition - faceCenter.WorldPosition).Magnitude * 2
			if depth > 0.3 and height > 0.3 then
				size = Vector3.new(depth * 1.05, height, depth)
			end
		end
	elseif head.Size.Y < 3 then
		size = Vector3.new(math.min(head.Size.X, 1.4), head.Size.Y, math.min(head.Size.Z, 1.4))
	end
	return center, size
end

local function extraPart(parent: Instance, head: BasePart, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material?, shape: Enum.PartType?): Part
	local p = Instance.new("Part")
	if shape then
		p.Shape = shape
	end
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.Anchored = false
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.Massless = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	local weld = Instance.new("WeldConstraint")
	weld.Part0 = head
	weld.Part1 = p
	weld.Parent = p
	return p
end

local function addExtra(m: Model, kind: string, tint: Color3?)
	if kind == "" then
		return
	end
	local head = m:FindFirstChild("Head")
	if not (head and head:IsA("BasePart")) then
		return
	end
	local folder = Instance.new("Model")
	folder.Name = "Extras"
	folder.Parent = m
	local c, s = headFrame(head)
	local w, h, d = s.X, s.Y, s.Z
	if kind == "Sunglasses" then
		local black = Color3.fromRGB(12, 12, 14)
		local y = h * 0.08
		local z = -d / 2 - 0.04
		extraPart(folder, head, Vector3.new(w * 0.98, 0.1, 0.08), c * CFrame.new(0, y + h * 0.12, z), black, Enum.Material.Metal)
		for _, side in ipairs({ -1, 1 }) do
			local lens = extraPart(folder, head, Vector3.new(w * 0.4, h * 0.24, 0.07), c * CFrame.new(side * w * 0.23, y, z), black, Enum.Material.Glass)
			lens.Reflectance = 0.35
			extraPart(folder, head, Vector3.new(0.07, 0.08, d * 0.75), c * CFrame.new(side * (w / 2 + 0.02), y + h * 0.12, -d * 0.12), black, Enum.Material.Metal)
		end
	elseif kind == "Beanie" then
		local color = tint or Color3.fromRGB(70, 140, 230)
		local cap = extraPart(folder, head, Vector3.new(h * 0.42, w * 1.1, w * 1.1), c * CFrame.new(0, h * 0.36, 0) * CFrame.Angles(0, 0, math.rad(90)), color, Enum.Material.Fabric, Enum.PartType.Cylinder)
		cap.Name = "Beanie"
		extraPart(folder, head, Vector3.new(h * 0.16, w * 1.16, w * 1.16), c * CFrame.new(0, h * 0.2, 0) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(240, 248, 255), Enum.Material.Fabric, Enum.PartType.Cylinder)
		extraPart(folder, head, Vector3.new(w * 0.34, w * 0.34, w * 0.34), c * CFrame.new(0, h * 0.62, 0), Color3.fromRGB(255, 255, 255), Enum.Material.Fabric, Enum.PartType.Ball)
	elseif kind == "FlameHair" then
		local colors = { Color3.fromRGB(255, 70, 20), Color3.fromRGB(255, 150, 30), Color3.fromRGB(255, 70, 20), Color3.fromRGB(255, 200, 60) }
		for i = 1, 4 do
			local x = (i - 2.5) * w * 0.22
			local tilt = (i - 2.5) * -9
			local spike = Instance.new("WedgePart")
			spike.Size = Vector3.new(w * 0.24, h * (0.45 + (i % 2) * 0.15), d * 0.55)
			spike.CFrame = c * CFrame.new(x, h * 0.62, d * 0.08) * CFrame.Angles(0, 0, math.rad(tilt))
			spike.Color = colors[i]
			spike.Material = Enum.Material.Neon
			spike.Anchored = false
			spike.CanCollide = false
			spike.CanQuery = false
			spike.CanTouch = false
			spike.Massless = true
			spike.Parent = folder
			local weld = Instance.new("WeldConstraint")
			weld.Part0 = head
			weld.Part1 = spike
			weld.Parent = spike
		end
	elseif kind == "Cap" then
		local color = tint or Color3.fromRGB(230, 60, 60)
		extraPart(folder, head, Vector3.new(h * 0.3, w * 1.06, w * 1.06), c * CFrame.new(0, h * 0.42, 0) * CFrame.Angles(0, 0, math.rad(90)), color, Enum.Material.Fabric, Enum.PartType.Cylinder)
		extraPart(folder, head, Vector3.new(w * 0.8, 0.1, d * 0.5), c * CFrame.new(0, h * 0.3, -d * 0.62), color, Enum.Material.Fabric)
	end
end

-----------------------------------------------------------------------
-- final touches every actor gets
-----------------------------------------------------------------------
local function prepare(m: Model, name: string)
	m.Name = name
	for _, d in ipairs(m:GetDescendants()) do
		if d:IsA("Script") or d:IsA("LocalScript") then
			d:Destroy() -- e.g. the default Animate script; the Director animates
		end
	end
	local humanoid = m:FindFirstChildOfClass("Humanoid")
	if humanoid then
		humanoid.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
		humanoid.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
		humanoid.NameDisplayDistance = 0
		humanoid.BreakJointsOnDeath = false
		humanoid.RequiresNeck = false
		if not humanoid:FindFirstChildOfClass("Animator") then
			Instance.new("Animator").Parent = humanoid
		end
	end
	local root = m:FindFirstChild("HumanoidRootPart")
	if root and root:IsA("BasePart") then
		m.PrimaryPart = root
		root.Anchored = false
	end
	m.Archivable = true
end

-----------------------------------------------------------------------
-- the hero
-----------------------------------------------------------------------
local function resolveUserId(): number
	if Config.UserId and Config.UserId > 0 then
		return Config.UserId
	end
	local waited = 0
	while waited < CONFIG.WaitForPlayerSeconds do
		local first = Players:GetPlayers()[1]
		if first then
			return first.UserId
		end
		waited += task.wait(0.2)
	end
	return 0
end

local function buildHero(): Model?
	local userId = resolveUserId()
	if userId > 0 then
		if Config.ForceR15 then
			local desc = descriptionOf(userId)
			if desc then
				local m = fromDescription(desc, Enum.HumanoidRigType.R15)
				if m then
					return m
				end
			end
		else
			local m = fromUserId(userId)
			if m then
				return m
			end
		end
	else
		warn("[HussTown] No UserId (Config.UserId is 0 and no player joined). Using the fallback look.")
	end
	local f = Config.HeroFallback
	local m = fromDescription(colorDescription(f.Skin, f.Shirt, f.Pants), Enum.HumanoidRigType.R15)
	if m then
		skinHands(m, f.Skin)
		ensureFace(m)
	end
	return m
end

-----------------------------------------------------------------------
-- supporting cast
-----------------------------------------------------------------------
local function buildNpc(spec: { [string]: any }, tint: Color3?): Model?
	local d = colorDescription(spec.Skin, spec.Shirt, spec.Pants)
	if (spec.ShirtId or 0) > 0 then
		d.Shirt = spec.ShirtId
	end
	if (spec.PantsId or 0) > 0 then
		d.Pants = spec.PantsId
	end
	if (spec.FaceId or 0) > 0 then
		d.Face = spec.FaceId
	end
	d.HatAccessory = spec.Hats or ""
	d.HairAccessory = spec.Hair or ""
	d.FaceAccessory = spec.FaceAcc or ""
	local m = fromDescription(d, Enum.HumanoidRigType.R15)
	if not m and (d.HatAccessory ~= "" or d.HairAccessory ~= "" or d.FaceAccessory ~= "" or d.Shirt > 0 or d.Pants > 0 or d.Face > 0) then
		-- an item id was wrong: try again with colors only
		m = fromDescription(colorDescription(spec.Skin, spec.Shirt, spec.Pants), Enum.HumanoidRigType.R15)
	end
	if not m then
		return nil
	end
	if (spec.ShirtId or 0) == 0 then
		skinHands(m, spec.Skin)
	end
	ensureFace(m)
	addExtra(m, spec.Extra or "", tint)
	return m
end

-----------------------------------------------------------------------
-- public
-----------------------------------------------------------------------
function Cast.build(): Folder
	local old = ReplicatedStorage:FindFirstChild(CONFIG.FolderName)
	if old then
		old:Destroy()
	end
	local folder = Instance.new("Folder")
	folder.Name = CONFIG.FolderName
	folder:SetAttribute("Ready", false)
	folder.Parent = ReplicatedStorage

	local hero = buildHero()
	if hero then
		prepare(hero, Config.HeroName)
		hero.Parent = folder
	end

	for name, spec in pairs(Config.Cast) do
		local m = buildNpc(spec, nil)
		if m then
			prepare(m, name)
			m.Parent = folder
		end
	end

	local skins = { Color3.fromRGB(255, 214, 170), Color3.fromRGB(206, 150, 110), Color3.fromRGB(140, 96, 66), Color3.fromRGB(240, 190, 150) }
	local pants = { Color3.fromRGB(50, 60, 90), Color3.fromRGB(70, 50, 40), Color3.fromRGB(40, 40, 46), Color3.fromRGB(90, 90, 100) }
	local extras = { "Cap", "", "Beanie", "", "Cap", "" }
	for i = 1, Config.CrowdCount do
		local shirt = Config.CrowdShirts[(i - 1) % #Config.CrowdShirts + 1]
		local spec = {
			Skin = skins[(i - 1) % #skins + 1],
			Shirt = shirt,
			Pants = pants[(i - 1) % #pants + 1],
			Extra = extras[(i - 1) % #extras + 1],
		}
		local m = buildNpc(spec, Color3.new(1 - shirt.R * 0.5, 1 - shirt.G * 0.5, 1 - shirt.B * 0.5))
		if m then
			prepare(m, "Crowd" .. i)
			m.Parent = folder
		end
	end

	folder:SetAttribute("Ready", true)
	return folder
end

return Cast
