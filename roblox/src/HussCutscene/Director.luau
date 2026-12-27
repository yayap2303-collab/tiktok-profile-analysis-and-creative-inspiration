--[[
=======================================================================
  Director                                             (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Director
  Used by:        HussClient (LocalScript)
=======================================================================
  Plays a timeline: a table of steps, each with a time `t` (seconds
  from the start) and an `action`. Every step runs on its own, so a
  slow camera move never delays a caption. To make Part 3, copy
  Timelines > Part2, rename it Part3 and edit the steps.

  TIMELINE FILE
    return {
      length = 42,                         -- seconds until the end
      groups = { Kids = {"FireKid", "IceKid", "Rex"} },
      poses  = { myPose = { Neck = {10, 0, 0} } },   -- optional extra poses
      setup  = {
        lighting = "Day",                  -- a preset from Config.Lighting
        camera = { pos = Vector3, look = Vector3, fov = 60 },
        actors = { Huss = { pos = Vector3, face = Vector3, anim = "idle",
                            pose = "hold", sword = "Mud", grip = "forward" } },
      },
      steps = { { t = 0, action = "caption", text = "Hello" }, ... },
    }
  `who` can be an actor name, a group name, "All" or a list of names.

  ACTIONS (fields marked ? are optional)
    caption     text, time?, color?        text "" hides the caption
    badge       text, color?, time?        small red label (PART 1)
    clearUI
    bubble      who, text, time?, style?, part?, offset?, shift?, size?
                style: "speech", "comic", "emote". Bubbles stay on screen and
                under the caption by themselves; offset (Vector3, studs) moves
                the point they follow, shift (Vector2, share of the frame)
                nudges them on screen, size 1.3 = 30% bigger
    camera      pos + look  OR  target, part?, front?, up?, side?, lookUp?, lookSide?
                fov?, time? (0 = cut), style?, dir?, follow?, from? {same fields}
    shake       intensity?, time?
    zoomPunch   amount?, time?
    anim        who, name, loop?, speed?, fade?   (names from Config.Animations)
    stopAnim    who, name?, fade?
    pose        who, name, time?           (poses listed in Actors)
    walk        who, to (Vector3 or list), run?, speed?
    face        who, toward (Vector3 or actor name), time?
    place       who, pos, face?
    hide / show who
    swordDrop   who, sword ("Fire", "Ice", "Lightning", "Mud", "Stone"), name?,
                mode? ("hand" or "ground"), time?, height?, grip?, thenPose?,
                front? (ground mode), sound?, landSound?
    hold        who, sword (prop name), grip?
    grip        who, grip, time?
    swordTwitch sword, strength?, time?
    dragonEye   sword, mode ("open", "close", "blink", "glow"), time?, level?
    glint       who                        sparkle on sunglasses
    sound       name, volume?, speed?, loop?, fadeIn?   (names from Config.Sounds)
    stopSound   name, fade?
    lighting    preset, time?
    dof         on, focus?, radius?, far?, near?
    fade        to (1 = black), time?, color?
    flash       color?, time?
    endCard     title, subtitle
    spawnSlime  name?, at, face?, size?
    slimeHop    name?, to, hops?, time?, height?
    slimeGrow   name?, by?, time?
    slimeSplat  name?, text?
    swing       who, after?
    upgradeSword sword, to
    zap         from (prop), to (prop or actor), time?
    custom      fn = function(director, step) ... end
--]]

local CollectionService = game:GetService("CollectionService")
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")

local Root = script.Parent
local Config = require(Root:WaitForChild("Config"))
local Actors = require(Root:WaitForChild("Actors"))
local Props = require(Root:WaitForChild("Props"))
local UI = require(Root:WaitForChild("UI"))
local CameraRig = require(Root:WaitForChild("CameraRig"))
local Sfx = require(Root:WaitForChild("Sfx"))
local TownBuilder = require(Root:WaitForChild("TownBuilder"))

local CONFIG = {
	ActorsFolder = "HussActors",
	StageName = "HussCutsceneStage",
	WindowNightColor = Color3.fromRGB(255, 214, 130),
	WindowDarkColor = Color3.fromRGB(40, 50, 80),
	LitWindowShare = 0.7,
}

local Director = {}
Director.__index = Director

type Step = { [string]: any }
local ACTIONS: { [string]: (any, Step) -> () } = {}
Director.ACTIONS = ACTIONS

-----------------------------------------------------------------------
-- creation
-----------------------------------------------------------------------
function Director.new(player: Player)
	local self = setmetatable({}, Director)
	self.player = player
	self.ui = UI.new(player:WaitForChild("PlayerGui") :: PlayerGui)
	self.cam = CameraRig.new()
	self.sfx = Sfx.new()
	self.sfx:preload()
	self.templates = nil :: Instance?
	self.state = "idle"
	self.t = 0
	self.threads = {} :: { thread }
	self.tweens = {} :: { Tween }
	self.conns = {} :: { RBXScriptConnection }
	self.actors = {} :: { [string]: any }
	self.props = {} :: { [string]: Model }
	self.eyes = {} :: { [string]: any }
	self.timeline = nil :: { [string]: any }?
	self.timelineName = ""
	self.stage = nil :: Folder?
	self.heartbeat = nil :: RBXScriptConnection?
	return self
end

-----------------------------------------------------------------------
-- bookkeeping (everything here is undone by reset)
-----------------------------------------------------------------------
function Director:trackTween(tw: Tween)
	table.insert(self.tweens, tw)
end

function Director:trackConnection(c: RBXScriptConnection)
	table.insert(self.conns, c)
end

function Director:tween(inst: Instance, time: number, goal: { [string]: any }, style: Enum.EasingStyle?, dir: Enum.EasingDirection?): Tween
	local tw = TweenService:Create(inst, TweenInfo.new(time, style or Enum.EasingStyle.Sine, dir or Enum.EasingDirection.InOut), goal)
	self:trackTween(tw)
	tw:Play()
	return tw
end

function Director:spawn(fn: () -> ()): thread
	local th = task.spawn(fn)
	table.insert(self.threads, th)
	return th
end

function Director:delay(seconds: number, fn: () -> ()): thread
	local th = task.delay(seconds, fn)
	table.insert(self.threads, th)
	return th
end

function Director:_cleanup()
	if self.heartbeat then
		self.heartbeat:Disconnect()
		self.heartbeat = nil
	end
	local current = coroutine.running()
	for _, th in ipairs(self.threads) do
		if th ~= current and coroutine.status(th) ~= "dead" then
			pcall(task.cancel, th)
		end
	end
	table.clear(self.threads)
	for _, tw in ipairs(self.tweens) do
		tw:Cancel()
	end
	table.clear(self.tweens)
	for _, c in ipairs(self.conns) do
		c:Disconnect()
	end
	table.clear(self.conns)
	self.sfx:stopAll()
	self.ui:clear()
	self.cam:stopEffects()
	if self.stage then
		self.stage:Destroy()
		self.stage = nil
	end
	table.clear(self.actors)
	table.clear(self.props)
	table.clear(self.eyes)
	local fx = self:_effects()
	fx.dof.Enabled = false
	UserInputService.MouseIconEnabled = true
end

-----------------------------------------------------------------------
-- lighting
-----------------------------------------------------------------------
function Director:_effects()
	local grade = Lighting:FindFirstChild("HussGrade") :: ColorCorrectionEffect?
	if not grade then
		local g = Instance.new("ColorCorrectionEffect")
		g.Name = "HussGrade"
		g.Parent = Lighting
		grade = g
	end
	local bloom = Lighting:FindFirstChild("HussBloom") :: BloomEffect?
	if not bloom then
		local b = Instance.new("BloomEffect")
		b.Name = "HussBloom"
		b.Intensity = 0.6
		b.Size = 24
		b.Threshold = 0.95
		b.Parent = Lighting
		bloom = b
	end
	local dof = Lighting:FindFirstChild("HussDOF") :: DepthOfFieldEffect?
	if not dof then
		local d = Instance.new("DepthOfFieldEffect")
		d.Name = "HussDOF"
		d.Enabled = false
		d.Parent = Lighting
		dof = d
	end
	local atmo = Lighting:FindFirstChildOfClass("Atmosphere")
	if not atmo then
		local a = Instance.new("Atmosphere")
		a.Name = "HussAtmosphere"
		a.Parent = Lighting
		atmo = a
	end
	return { grade = grade :: ColorCorrectionEffect, bloom = bloom :: BloomEffect, dof = dof :: DepthOfFieldEffect, atmo = atmo :: Atmosphere }
end

function Director:_nightLights(on: boolean)
	for _, l in ipairs(CollectionService:GetTagged(TownBuilder.LIGHT_TAG)) do
		if l:IsA("Light") then
			l.Enabled = on
		end
	end
	for _, g in ipairs(CollectionService:GetTagged(TownBuilder.LAMP_TAG)) do
		if g:IsA("BasePart") then
			g.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
		end
	end
	for i, w in ipairs(CollectionService:GetTagged(TownBuilder.WINDOW_TAG)) do
		if w:IsA("BasePart") then
			if w:GetAttribute("DayColor") == nil then
				w:SetAttribute("DayColor", w.Color)
			end
			local lit = on and ((i * 7) % 10) < CONFIG.LitWindowShare * 10
			if lit then
				w.Material = Enum.Material.Neon
				w.Color = CONFIG.WindowNightColor
			else
				w.Material = Enum.Material.SmoothPlastic
				w.Color = on and CONFIG.WindowDarkColor or (w:GetAttribute("DayColor") :: Color3)
			end
		end
	end
end

function Director:_lighting(name: string, time: number)
	local p = Config.Lighting[name]
	if not p then
		warn("[HussTown] No lighting preset named " .. tostring(name))
		return
	end
	local fx = self:_effects()
	local function set(inst: Instance, goal: { [string]: any })
		if time > 0 then
			self:tween(inst, time, goal)
		else
			for k, v in pairs(goal) do
				(inst :: any)[k] = v
			end
		end
	end
	set(Lighting, {
		ClockTime = p.ClockTime,
		Brightness = p.Brightness,
		ExposureCompensation = p.ExposureCompensation,
		Ambient = p.Ambient,
		OutdoorAmbient = p.OutdoorAmbient,
	})
	set(fx.grade, { Saturation = p.Saturation, Contrast = p.Contrast, TintColor = p.Tint })
	set(fx.atmo, { Density = p.AtmosphereDensity, Color = p.AtmosphereColor, Haze = p.Haze })
	if time > 0 then
		self:delay(time * 0.55, function()
			self:_nightLights(p.NightLights)
		end)
	else
		self:_nightLights(p.NightLights)
	end
end

-----------------------------------------------------------------------
-- finding things
-----------------------------------------------------------------------
function Director:_names(who: any): { string }
	local out = {}
	local groups = self.timeline and self.timeline.groups or {}
	local function add(n: string, depth: number)
		if depth > 5 then
			return
		end
		local g = groups[n]
		if g then
			for _, m in ipairs(g) do
				add(m, depth + 1)
			end
		elseif n == "All" then
			for k in pairs(self.actors) do
				table.insert(out, k)
			end
		else
			table.insert(out, n)
		end
	end
	if type(who) == "table" then
		for _, n in ipairs(who) do
			add(n, 0)
		end
	elseif type(who) == "string" then
		add(who, 0)
	end
	return out
end

function Director:_actorsOf(who: any): { any }
	local list = {}
	for _, n in ipairs(self:_names(who)) do
		local a = self.actors[n]
		if a then
			table.insert(list, a)
		end
	end
	return list
end

function Director:_part(target: string, partName: string?): BasePart?
	local actor = self.actors[target]
	if actor then
		return actor:part(partName)
	end
	local prop = self.props[target]
	if prop then
		if partName then
			local p = prop:FindFirstChild(partName, true)
			if p and p:IsA("BasePart") then
				return p
			end
		end
		return prop.PrimaryPart
	end
	return nil
end

function Director:_point(v: any): Vector3?
	if typeof(v) == "Vector3" then
		return v
	end
	if type(v) == "string" then
		local p = self:_part(v, "HumanoidRootPart")
		return p and p.Position
	end
	return nil
end

-- Builds a function that returns the camera CFrame for a shot table.
function Director:_shotFn(s: Step): (() -> CFrame?)?
	if s.pos and s.look then
		local cf = CFrame.lookAt(s.pos, s.look)
		return function()
			return cf
		end
	end
	if s.target then
		return function()
			local part = self:_part(s.target, s.part)
			if not part then
				return nil
			end
			local actor = self.actors[s.target]
			local base: CFrame
			if actor and actor.root and s.useRoot ~= false then
				base = CFrame.new(part.Position) * actor.root.CFrame.Rotation
			else
				base = part.CFrame
			end
			local pos = base.Position + base.LookVector * (s.front or 6) + base.UpVector * (s.up or 0) + base.RightVector * (s.side or 0)
			local look = base.Position + base.UpVector * (s.lookUp or 0) + base.RightVector * (s.lookSide or 0)
			return CFrame.lookAt(pos, look)
		end
	end
	warn("[HussTown] A camera shot needs pos + look, or a target")
	return nil
end

-----------------------------------------------------------------------
-- timeline control
-----------------------------------------------------------------------
function Director:load(name: string): boolean
	local folder = Root:FindFirstChild("Timelines")
	local mod = folder and folder:FindFirstChild(name)
	if not (mod and mod:IsA("ModuleScript")) then
		warn("[HussTown] No timeline named " .. name .. " in HussCutscene > Timelines")
		return false
	end
	local ok, data = pcall(require, mod)
	if not ok or type(data) ~= "table" then
		warn("[HussTown] Timeline " .. name .. " has an error: " .. tostring(data))
		return false
	end
	self.timeline = data
	self.timelineName = name
	return true
end

function Director:_spawnActor(name: string, spec: { [string]: any })
	if not self.templates then
		self.templates = ReplicatedStorage:WaitForChild(CONFIG.ActorsFolder)
	end
	local template = self.templates:FindFirstChild(name)
	if not (template and template:IsA("Model")) then
		warn("[HussTown] The timeline uses an actor called " .. name .. " but HussActors has no model with that name")
		return
	end
	local m = template:Clone()
	m.Parent = self.stage
	local actor = Actors.new(m, self)
	self.actors[name] = actor
	actor:place(spec.pos or Vector3.zero, spec.face)
	actor:play(spec.anim or "idle", { fade = 0 })
	if spec.sword then
		local swordName = spec.swordName or (spec.sword .. "Sword")
		local sword = Props.sword(spec.sword)
		sword.Name = swordName
		sword.Parent = self.stage
		actor:hold(sword, spec.grip)
		self.props[swordName] = sword
	end
	if spec.pose then
		actor:pose(spec.pose, 0, self.timeline and self.timeline.poses)
	end
	if spec.hidden then
		actor:hide()
	end
end

function Director:prepare()
	self:_cleanup()
	local T = self.timeline
	if not T then
		return
	end
	local stage = Instance.new("Folder")
	stage.Name = CONFIG.StageName
	local fx = Instance.new("Folder")
	fx.Name = "Fx"
	fx.Parent = stage
	stage.Parent = workspace
	self.stage = stage
	Props.setFxParent(fx)

	local setup = T.setup or {}
	for name, spec in pairs(setup.actors or {}) do
		self:_spawnActor(name, spec)
	end
	self:_lighting(setup.lighting or "Day", 0)
	if setup.camera then
		local fn = self:_shotFn(setup.camera)
		local cf = fn and fn()
		if cf then
			self.cam:cut(cf, setup.camera.fov)
		end
	end
	self.t = 0
	self.ui:setIdle(true)
	self.state = "ready"
end

function Director:_run(step: Step)
	local handler = ACTIONS[step.action]
	if not handler then
		warn("[HussTown] Unknown action '" .. tostring(step.action) .. "' at t=" .. tostring(step.t))
		return
	end
	local ok, err = pcall(handler, self, step)
	if not ok then
		warn(("[HussTown] Step %s at %.2fs failed: %s"):format(tostring(step.action), step.t or -1, tostring(err)))
	end
end

function Director:play()
	local T = self.timeline
	if not T or self.state == "playing" then
		return
	end
	if self.state ~= "ready" then
		self:prepare()
	end
	self.state = "playing"
	self.ui:setIdle(false)
	if Config.HideCoreGui then
		UserInputService.MouseIconEnabled = false
	end

	local steps = {}
	local order = {}
	for i, st in ipairs(T.steps or {}) do
		if type(st.t) == "number" and type(st.action) == "string" then
			table.insert(steps, st)
			order[st] = i
		else
			warn("[HussTown] Skipping a step without t or action (step #" .. i .. ")")
		end
	end
	table.sort(steps, function(a, b)
		if a.t == b.t then
			return order[a] < order[b]
		end
		return a.t < b.t
	end)

	local length = T.length or (steps[#steps] and steps[#steps].t + 2) or 0
	local index = 1
	self.t = -(Config.StartDelay or 0)
	self.heartbeat = RunService.Heartbeat:Connect(function(dt)
		self.t += dt
		while index <= #steps and steps[index].t <= self.t do
			local step = steps[index]
			index += 1
			self:spawn(function()
				self:_run(step)
			end)
		end
		if index > #steps and self.t >= length then
			if self.heartbeat then
				self.heartbeat:Disconnect()
				self.heartbeat = nil
			end
			self.state = "finished"
			UserInputService.MouseIconEnabled = true
		end
	end)
end

function Director:reset()
	self:prepare()
end

-----------------------------------------------------------------------
-- ACTIONS: screen
-----------------------------------------------------------------------
ACTIONS.caption = function(self, s)
	self.ui:caption(s.text or "", s.time or 2.6, s.color)
end

ACTIONS.badge = function(self, s)
	self.ui:badgeShow(s.text or "PART 1", s.color, s.time)
end

ACTIONS.clearUI = function(self, _s)
	self.ui:clear()
end

ACTIONS.bubble = function(self, s)
	for _, n in ipairs(self:_names(s.who)) do
		local actor = self.actors[n]
		local part = actor and actor:part(s.part or "Head") or self:_part(n, s.part)
		if part then
			self.ui:bubble(part, s.text or "...", s.time, s.style, { offset = s.offset, shift = s.shift, size = s.size })
		end
	end
end

ACTIONS.fade = function(self, s)
	self.ui:fade(s.to or 1, s.time, s.color)
end

ACTIONS.flash = function(self, s)
	self.ui:flash(s.color, s.time)
end

ACTIONS.endCard = function(self, s)
	self.ui:endCard(s.title or "PART 2 TOMORROW", s.subtitle or "Follow so you don't miss it")
end

-----------------------------------------------------------------------
-- ACTIONS: camera
-----------------------------------------------------------------------
ACTIONS.camera = function(self, s)
	local fn = self:_shotFn(s)
	if not fn then
		return
	end
	if s.from then
		local fromFn = self:_shotFn(s.from)
		local fromCF = fromFn and fromFn()
		if fromCF then
			self.cam:cut(fromCF, s.from.fov)
		end
	end
	if s.follow then
		self.cam:follow(fn, s.fov, s.time)
		return
	end
	local cf = fn()
	if not cf then
		return
	end
	local time = s.time or 0
	if time <= 0 then
		self.cam:cut(cf, s.fov)
	else
		local style = (Enum.EasingStyle :: any)[s.style or "Sine"]
		local dir = (Enum.EasingDirection :: any)[s.dir or "InOut"]
		self.cam:move(cf, s.fov, time, style, dir)
	end
end

ACTIONS.shake = function(self, s)
	self.cam:shake(s.intensity or 0.6, s.time or 0.5)
end

ACTIONS.zoomPunch = function(self, s)
	self.cam:zoomPunch(s.amount or 8, s.time or 0.3)
end

ACTIONS.dof = function(self, s)
	local dof = self:_effects().dof
	if s.on == false then
		dof.Enabled = false
		return
	end
	dof.FocusDistance = s.focus or 3
	dof.InFocusRadius = s.radius or 1
	dof.FarIntensity = s.far or 0.7
	dof.NearIntensity = s.near or 0
	dof.Enabled = true
end

-----------------------------------------------------------------------
-- ACTIONS: actors
-----------------------------------------------------------------------
ACTIONS.anim = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:play(s.name or "idle", { loop = s.loop, speed = s.speed, fade = s.fade })
	end
end

ACTIONS.stopAnim = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:stopAnim(s.name, s.fade)
	end
end

ACTIONS.pose = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:pose(s.name or "none", s.time, self.timeline and self.timeline.poses)
	end
end

ACTIONS.walk = function(self, s)
	for i, a in ipairs(self:_actorsOf(s.who)) do
		local target = s.to
		if type(target) == "table" then
			target = target[i] or target[#target]
		end
		if typeof(target) == "Vector3" then
			a:walkTo(target, s.run, s.speed)
		end
	end
end

ACTIONS.face = function(self, s)
	local target = self:_point(s.toward)
	if not target then
		return
	end
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:face(target, s.time)
	end
end

ACTIONS.place = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:place(s.pos, s.face)
	end
end

ACTIONS.hide = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:hide()
	end
end

ACTIONS.show = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:show()
	end
end

ACTIONS.glint = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		local head = a:part("Head")
		if head then
			local pos = (head.CFrame * CFrame.new(0.28, 0.12, -0.7)).Position
			Props.burst(pos, Color3.new(1, 1, 1), 5, { size = 1.1, speedMin = 0, speedMax = 0.4, lifeMin = 0.25, lifeMax = 0.4 })
		end
	end
	if s.sound ~= false then
		self.sfx:play(s.sound or "Sparkle")
	end
end

-----------------------------------------------------------------------
-- ACTIONS: swords
-----------------------------------------------------------------------
ACTIONS.swordDrop = function(self, s)
	local actor = self:_actorsOf(s.who)[1]
	if not actor or not actor.root then
		return
	end
	local kind = s.sword or "Fire"
	local name = s.name or (kind .. "Sword")
	local sword = Props.sword(kind)
	sword.Name = name
	self.props[name] = sword
	local handle = sword.PrimaryPart :: BasePart
	local mode = s.mode or "hand"
	local dur = s.time or 0.9
	local height = s.height or 38
	local grip = s.grip or "extend"
	local poses = self.timeline and self.timeline.poses

	local targetFn: () -> CFrame
	local groundPos = Vector3.zero
	if mode == "ground" then
		local rootCF = actor.root.CFrame
		local p = rootCF.Position + rootCF.LookVector * (s.front or 2.2) + rootCF.RightVector * (s.side or 0)
		groundPos = Vector3.new(p.X, Actors.groundY(p, { self.stage }), p.Z)
		local tipY = (sword:GetAttribute("TipY") :: number?) or 4
		local stuck = CFrame.new(groundPos + Vector3.new(0, tipY - (s.buried or 0.7), 0))
			* rootCF.Rotation
			* CFrame.Angles(math.rad(180 + (s.tilt or 12)), 0, math.rad(s.roll or 6))
		targetFn = function()
			return stuck
		end
	else
		if s.catchPose ~= false then
			actor:pose(s.catchPose or "catch", 0.35, poses)
		end
		targetFn = function()
			return actor:gripWorld(grip)
		end
	end

	handle.CFrame = targetFn() + Vector3.new(0, height, 0)
	sword.Parent = self.stage
	Props.setTrail(sword, true)
	self.sfx:play(s.sound or "Whoosh", { speed = s.soundSpeed })

	local elapsed = 0
	local landed = false
	local conn
	conn = RunService.Heartbeat:Connect(function(dt)
		elapsed += dt
		local a = math.clamp(elapsed / dur, 0, 1)
		local goal = targetFn()
		local from = goal + Vector3.new(0, height, 0)
		handle.CFrame = from:Lerp(goal, a * a) * CFrame.Angles(0, (1 - a) * math.pi * 4, 0)
		if a >= 1 then
			conn:Disconnect()
			landed = true
		end
	end)
	self:trackConnection(conn)
	while not landed do
		task.wait()
	end
	Props.setTrail(sword, false)

	if mode == "ground" then
		handle.CFrame = targetFn()
		Props.mudSplat(groundPos)
		self.sfx:play(s.landSound or "Splat")
		self.cam:shake(s.shake or 0.35, 0.35)
	else
		actor:hold(sword, grip)
		Props.glowBurst(sword)
		self.sfx:play(s.landSound or "SwordGet")
		if s.thenPose then
			actor:pose(s.thenPose, 0.35, poses)
		end
	end
end

ACTIONS.hold = function(self, s)
	local actor = self:_actorsOf(s.who)[1]
	local sword = self.props[s.sword]
	if actor and sword then
		actor:hold(sword, s.grip)
	end
end

ACTIONS.grip = function(self, s)
	for _, a in ipairs(self:_actorsOf(s.who)) do
		a:setGrip(s.grip or "forward", s.time)
	end
end

ACTIONS.swordTwitch = function(self, s)
	local sword = self.props[s.sword]
	local handle = sword and sword.PrimaryPart
	if not handle then
		return
	end
	if s.sound ~= false then
		self.sfx:play(s.sound or "Squish")
	end
	local strength = s.strength or 1
	local dur = s.time or 0.35
	local function jiggle(k: number): CFrame
		return CFrame.Angles(math.rad((math.random() - 0.5) * 14 * k), math.rad((math.random() - 0.5) * 8 * k), math.rad((math.random() - 0.5) * 16 * k))
	end
	local weld = handle:FindFirstChild("SwordGrip")
	local t = 0
	if weld and weld:IsA("Weld") then
		local base = weld.C0
		while t < dur do
			weld.C0 = base * jiggle(strength * (1 - t / dur))
			t += task.wait(0.03)
		end
		weld.C0 = base
	else
		local base = handle.CFrame
		while t < dur do
			handle.CFrame = base * jiggle(strength * (1 - t / dur))
			t += task.wait(0.03)
		end
		handle.CFrame = base
	end
end

ACTIONS.dragonEye = function(self, s)
	local sword = self.props[s.sword]
	if not sword then
		return
	end
	local eye = self.eyes[s.sword]
	if not eye then
		eye = Props.dragonEye(sword)
		self.eyes[s.sword] = eye
	end
	if not eye then
		return
	end
	local mode = s.mode or "open"
	if mode == "open" then
		eye.open(s.time)
	elseif mode == "close" then
		eye.close(s.time)
	elseif mode == "blink" then
		eye.blink()
	elseif mode == "glow" then
		eye.glow(s.level or 1, s.time)
	end
end

ACTIONS.upgradeSword = function(self, s)
	local sword = self.props[s.sword]
	if sword then
		Props.upgrade(sword, s.to or "Stone")
		self.sfx:play(s.sound or "SwordGet")
		self.ui:flash(Color3.new(1, 1, 1), 0.3)
	end
end

ACTIONS.swing = function(self, s)
	local poses = self.timeline and self.timeline.poses
	for _, a in ipairs(self:_actorsOf(s.who)) do
		self:spawn(function()
			local windup = s.windup or 0.22
			local strike = s.strike or 0.12
			a:pose("swingUp", windup, poses)
			task.wait(windup + (s.pause or 0.08))
			self.sfx:play(s.sound or "Whoosh")
			a:pose("swingDown", strike, poses)
			task.wait(strike + 0.35)
			a:pose(s.after or "hold", 0.4, poses)
		end)
	end
end

-----------------------------------------------------------------------
-- ACTIONS: sound and light
-----------------------------------------------------------------------
ACTIONS.sound = function(self, s)
	self.sfx:play(s.name, { volume = s.volume, speed = s.speed, loop = s.loop, fadeIn = s.fadeIn })
end

ACTIONS.stopSound = function(self, s)
	self.sfx:stop(s.name, s.fade)
end

ACTIONS.lighting = function(self, s)
	self:_lighting(s.preset or "Day", s.time or 2.5)
end

-----------------------------------------------------------------------
-- ACTIONS: slime (Part 2)
-----------------------------------------------------------------------
function Director:_scaleModel(m: Model, to: number, time: number, keepOnGround: boolean)
	local value = Instance.new("NumberValue")
	value.Value = m:GetScale()
	local body = m.PrimaryPart
	local groundY = body and (body.Position.Y - body.Size.Y / 2) or 0
	local conn = value.Changed:Connect(function(x)
		if not m.Parent then
			return
		end
		m:ScaleTo(math.max(x, 0.02))
		if keepOnGround and body then
			local pivot = m:GetPivot()
			m:PivotTo(pivot + Vector3.new(0, groundY + body.Size.Y / 2 - body.Position.Y, 0))
		end
	end)
	self:trackConnection(conn)
	local tw = self:tween(value, time, { Value = to }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
	tw.Completed:Once(function()
		conn:Disconnect()
		value:Destroy()
	end)
end

ACTIONS.spawnSlime = function(self, s)
	local name = s.name or "Slime"
	local size = s.size or 6
	local slime = Props.slime(size)
	slime.Name = name
	local at = s.at or Vector3.new(0, 0, -12)
	local gy = Actors.groundY(at, { self.stage })
	local center = Vector3.new(at.X, gy + size * 0.4, at.Z)
	local toward = self:_point(s.face) or Vector3.new(at.X, center.Y, at.Z + 10)
	slime:PivotTo(CFrame.lookAt(center, Vector3.new(toward.X, center.Y, toward.Z)))
	slime.Parent = self.stage
	self.props[name] = slime
	slime:ScaleTo(0.05)
	self:_scaleModel(slime, 1, s.time or 0.45, true)
	self.sfx:play(s.sound or "Pop", { speed = 0.7 })
end

ACTIONS.slimeHop = function(self, s)
	local slime = self.props[s.name or "Slime"]
	local body = slime and slime.PrimaryPart
	if not (slime and body) then
		return
	end
	local hops = s.hops or 2
	local per = (s.time or 1.2) / hops
	local startPos = slime:GetPivot().Position
	local goal = s.to or startPos
	local goalPos = Vector3.new(goal.X, Actors.groundY(goal, { self.stage }) + body.Size.Y / 2, goal.Z)
	for i = 1, hops do
		local p0 = slime:GetPivot().Position
		local p1 = startPos:Lerp(goalPos, i / hops)
		local flat = Vector3.new(p1.X, p0.Y, p1.Z)
		local rot = (flat - p0).Magnitude > 0.05 and CFrame.lookAt(p0, flat).Rotation or slime:GetPivot().Rotation
		Props.squash(slime, 1.15, 0.8, 0.08)
		task.wait(0.08)
		Props.squash(slime, 0.9, 1.15, 0.1)
		local t = 0
		while t < per do
			local a = math.clamp(t / per, 0, 1)
			local pos = p0:Lerp(p1, a) + Vector3.new(0, math.sin(a * math.pi) * (s.height or 4), 0)
			slime:PivotTo(CFrame.new(pos) * rot)
			t += task.wait()
		end
		slime:PivotTo(CFrame.new(p1) * rot)
		Props.squash(slime, 1.25, 0.7, 0.08)
		self.sfx:play("Thud", { speed = 0.8, volume = 0.6 })
		task.wait(0.1)
		Props.squash(slime, 1, 1, 0.15)
	end
end

ACTIONS.slimeGrow = function(self, s)
	local slime = self.props[s.name or "Slime"]
	if slime then
		self:_scaleModel(slime, slime:GetScale() * (s.by or 1.5), s.time or 0.6, true)
		self.sfx:play(s.sound or "Pop", { speed = 0.55 })
	end
end

ACTIONS.slimeSplat = function(self, s)
	local name = s.name or "Slime"
	local slime = self.props[name]
	if not slime then
		return
	end
	local pos = slime:GetPivot().Position
	local gy = Actors.groundY(pos, { self.stage })
	Props.gooSplat(Vector3.new(pos.X, gy, pos.Z))
	Props.burst(pos, Props.CONFIG.GooColor, 50, {
		texture = Props.CONFIG.SMOKE_TEXTURE,
		size = 1.4,
		speedMin = 10,
		speedMax = 26,
		lightEmission = 0.2,
		accel = Vector3.new(0, -30, 0),
		drag = 1,
	})
	local marker = Props.marker(pos + Vector3.new(0, 1, 0))
	self.ui:bubble(marker, s.text or "SPLAT!", 1.4, "comic")
	slime:Destroy()
	self.props[name] = nil
	self.sfx:play(s.sound or "Splat")
	self.cam:shake(s.shake or 0.8, 0.5)
end

ACTIONS.zap = function(self, s)
	local from = self:_part(s.from, s.fromPart or "Blade")
	local to = self:_part(s.to, s.toPart)
	if from and to then
		self:trackConnection(Props.zap(from, to.Position, s.time or 0.8))
		self.sfx:play(s.sound or "Zap")
	end
end

-----------------------------------------------------------------------
-- ACTIONS: anything else
-----------------------------------------------------------------------
ACTIONS.custom = function(self, s)
	if type(s.fn) == "function" then
		s.fn(self, s)
	end
end

return Director
