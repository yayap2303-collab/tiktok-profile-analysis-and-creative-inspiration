--[[
=======================================================================
  Actors                                               (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Actors
  Used by:        Director (client)
=======================================================================
  One Actor = one character on the stage. It can play animations,
  take procedural poses, walk, turn, hide and hold a sword.

  POSES rotate body joints on top of whatever animation is playing.
  Values are degrees {X, Y, Z} for R15 joints:
     Shoulders: +X raises the arm forward. RightShoulder +Z / LeftShoulder
                -Z raise the arm out to the side.
     Elbows:    +X bends the forearm forward.
     Neck:      -X looks down, +X looks up, Y turns the head.
     Waist:     -X leans forward, Y twists.
  "grip" = how the sword sits in the right hand (see GRIPS).
  Timelines can add their own poses:  T.poses = { myPose = {...} }
--]]

local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local Config = require(script.Parent:WaitForChild("Config"))

local CONFIG = {
	WalkSpeed = 12,
	RunSpeed = 22,
	PoseTime = 0.3, -- default seconds to blend into a pose
}

local POSES: { [string]: { [string]: any } } = {
	none = {},
	hold = { RightShoulder = { 18, 0, 0 }, RightElbow = { 72, 0, 0 }, grip = "forward" },
	lowHold = { RightShoulder = { 6, 0, 0 }, grip = "forwardDown" },
	catch = { RightShoulder = { 150, 0, 12 }, RightElbow = { 10, 0, 0 }, Neck = { 14, 0, 0 }, grip = "extend" },
	raise = { RightShoulder = { 168, 0, 8 }, LeftShoulder = { 0, 0, -14 }, Neck = { 10, 0, 0 }, grip = "extend" },
	flex = {
		RightShoulder = { 55, 0, 18 },
		RightElbow = { 118, 0, 0 },
		LeftShoulder = { 0, 0, -22 },
		LeftElbow = { 40, 0, 0 },
		Neck = { 8, -14, 0 },
		Waist = { 0, 12, 0 },
		grip = "forward",
	},
	lookUp = { Neck = { 22, 0, 0 } },
	hopeful = {
		Neck = { 18, 0, 0 },
		RightShoulder = { 38, 0, -12 },
		RightElbow = { 72, 0, 0 },
		LeftShoulder = { 38, 0, 12 },
		LeftElbow = { 72, 0, 0 },
	},
	shocked = {
		Neck = { 12, 0, 0 },
		Waist = { 6, 0, 0 },
		RightShoulder = { 55, 0, 35 },
		RightElbow = { 60, 0, 0 },
		LeftShoulder = { 55, 0, -35 },
		LeftElbow = { 60, 0, 0 },
	},
	shockedHold = {
		Neck = { 10, 0, 0 },
		Waist = { 8, 0, 0 },
		RightShoulder = { 28, 0, 0 },
		RightElbow = { 62, 0, 0 },
		LeftShoulder = { 62, 0, -30 },
		LeftElbow = { 70, 0, 0 },
		grip = "forward",
	},
	sad = { Neck = { -32, 0, 0 }, Waist = { -10, 0, 0 }, RightShoulder = { 4, 0, 0 }, LeftShoulder = { 4, 0, 0 } },
	sadHold = { Neck = { -30, 0, 0 }, Waist = { -10, 0, 0 }, RightShoulder = { 10, 0, 0 }, LeftShoulder = { 4, 0, 0 }, grip = "forwardDown" },
	lookSword = { Neck = { -14, 0, 0 }, Waist = { -4, 0, 0 }, RightShoulder = { 22, 0, -8 }, RightElbow = { 80, 0, 0 }, grip = "forward" },
	swingUp = { RightShoulder = { 175, 0, 10 }, Waist = { 4, 0, 0 }, grip = "extend" },
	swingDown = { RightShoulder = { 55, 0, -10 }, Waist = { -14, 0, 0 }, grip = "extend" },
	point = { RightShoulder = { 90, 0, 0 } },
}

-- Sword grips, in hand space. The sword's blade is its local +Y axis.
local GRIPS: { [string]: CFrame } = {
	forward = CFrame.Angles(math.rad(-90), 0, 0), -- blade sticks out of the fist (vertical when the forearm points forward)
	forwardDown = CFrame.Angles(math.rad(-115), 0, 0), -- same, tilted down 25 degrees
	extend = CFrame.Angles(math.rad(180), 0, 0), -- blade continues the arm line (sword to the sky when the arm is up)
}

local Actor = {}
Actor.__index = Actor

local Actors = {}
Actors.Actor = Actor
Actors.POSES = POSES
Actors.GRIPS = GRIPS
Actors.CONFIG = CONFIG

-----------------------------------------------------------------------
function Actors.groundY(pos: Vector3, ignore: { Instance }): number
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	params.FilterDescendantsInstances = ignore
	params.IgnoreWater = true
	local hit = workspace:Raycast(pos + Vector3.new(0, 60, 0), Vector3.new(0, -200, 0), params)
	if hit then
		return hit.Position.Y
	end
	return 0
end

function Actors.new(m: Model, director: any)
	local self = setmetatable({}, Actor)
	self.model = m
	self.name = m.Name
	self.director = director
	self.humanoid = m:FindFirstChildOfClass("Humanoid") :: Humanoid
	self.root = m:FindFirstChild("HumanoidRootPart") :: BasePart
	local animator = self.humanoid and self.humanoid:FindFirstChildOfClass("Animator")
	if self.humanoid and not animator then
		animator = Instance.new("Animator")
		animator.Parent = self.humanoid
	end
	self.animator = animator
	self.isR15 = self.humanoid ~= nil and self.humanoid.RigType == Enum.HumanoidRigType.R15
	self.animIds = self.isR15 and Config.Animations or Config.AnimationsR6
	self.tracks = {}
	self.joints = {}
	self.restC0 = {}
	for _, d in ipairs(m:GetDescendants()) do
		if d:IsA("Motor6D") then
			self.joints[d.Name] = d
			self.restC0[d.Name] = d.C0
		end
	end
	self.sword = nil
	self.gripWeld = nil
	self.grip = "forward"
	self.homeParent = m.Parent
	return self
end

-----------------------------------------------------------------------
-- placing, hiding
-----------------------------------------------------------------------
function Actor:place(pos: Vector3, faceToward: Vector3?)
	local look = faceToward and Vector3.new(faceToward.X, pos.Y, faceToward.Z) or (pos + Vector3.new(0, 0, 1))
	if (look - pos).Magnitude < 0.01 then
		look = pos + Vector3.new(0, 0, 1)
	end
	local cf = CFrame.lookAt(pos, look)
	self.model:PivotTo(cf)
	local ground = Actors.groundY(pos, { self.model, self.director and self.director.stage or self.model })
	local bb, size = self.model:GetBoundingBox()
	local bottom = bb.Position.Y - size.Y / 2
	self.model:PivotTo(cf + Vector3.new(0, ground - bottom + 0.05, 0))
	if self.root then
		self.root.AssemblyLinearVelocity = Vector3.zero
		self.root.AssemblyAngularVelocity = Vector3.zero
	end
end

function Actor:hide()
	if self.model.Parent then
		self.homeParent = self.model.Parent
		self.model.Parent = nil
	end
end

function Actor:show()
	if not self.model.Parent then
		self.model.Parent = self.homeParent
	end
end

function Actor:part(name: string?): BasePart?
	local p = self.model:FindFirstChild(name or "Head")
	if p and p:IsA("BasePart") then
		return p
	end
	return self.root
end

-----------------------------------------------------------------------
-- animations
-----------------------------------------------------------------------
function Actor:track(name: string): AnimationTrack?
	if self.tracks[name] then
		return self.tracks[name]
	end
	local id = self.animIds[name]
	if not id or id == "" or not self.animator then
		return nil
	end
	local anim = Instance.new("Animation")
	anim.AnimationId = id
	local ok, track = pcall(function()
		return self.animator:LoadAnimation(anim)
	end)
	if ok and track then
		self.tracks[name] = track
		return track
	end
	warn("[HussTown] Could not load animation", name, id, track)
	return nil
end

function Actor:play(name: string, opts: { [string]: any }?)
	local o = opts or {}
	local track = self:track(name)
	if not track then
		return
	end
	if name == "idle" then
		track.Priority = Enum.AnimationPriority.Idle
	elseif name == "walk" or name == "run" then
		track.Priority = Enum.AnimationPriority.Movement
	else
		track.Priority = Enum.AnimationPriority.Action
	end
	if o.loop ~= nil then
		track.Looped = o.loop
	else
		track.Looped = (name == "idle" or name == "walk" or name == "run" or name == "dance")
	end
	track:Play(o.fade or 0.2, o.weight or 1, o.speed or 1)
end

function Actor:stopAnim(name: string?, fade: number?)
	for trackName, track in pairs(self.tracks) do
		if (name == nil and trackName ~= "idle") or trackName == name then
			track:Stop(fade or 0.25)
		end
	end
end

-----------------------------------------------------------------------
-- poses
-----------------------------------------------------------------------
function Actor:pose(name: string, time: number?, extraPoses: { [string]: any }?)
	local def = (extraPoses and extraPoses[name]) or POSES[name]
	if not def then
		warn("[HussTown] Unknown pose:", name)
		return
	end
	local t = time or CONFIG.PoseTime
	local info = TweenInfo.new(math.max(t, 0.01), Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
	for jointName, joint in pairs(self.joints) do
		if jointName ~= "Root" then
			local rest = self.restC0[jointName]
			local r = self.isR15 and def[jointName] or nil
			local goal = rest
			if r then
				goal = rest * CFrame.Angles(math.rad(r[1]), math.rad(r[2]), math.rad(r[3]))
			end
			if t <= 0 then
				joint.C0 = goal
			else
				self:_tween(joint, info, { C0 = goal })
			end
		end
	end
	if def.grip then
		self:setGrip(def.grip, t)
	end
end

function Actor:_tween(inst: Instance, info: TweenInfo, goal: { [string]: any }): Tween
	local tw = TweenService:Create(inst, info, goal)
	if self.director then
		self.director:trackTween(tw)
	end
	tw:Play()
	return tw
end

-----------------------------------------------------------------------
-- moving
-----------------------------------------------------------------------
function Actor:walkTo(pos: Vector3, run: boolean?, speed: number?)
	if not self.humanoid then
		return
	end
	local animName = run and "run" or "walk"
	local ws = speed or (run and CONFIG.RunSpeed or CONFIG.WalkSpeed)
	self.humanoid.WalkSpeed = ws
	self:play(animName, { speed = run and ws / 20 or ws / 13, fade = 0.2 })
	self.humanoid:MoveTo(pos)
	local conn
	conn = self.humanoid.MoveToFinished:Connect(function()
		conn:Disconnect()
		local track = self.tracks[animName]
		if track then
			track:Stop(0.25)
		end
	end)
	if self.director then
		self.director:trackConnection(conn)
	end
end

function Actor:face(target: Vector3, time: number?)
	local root = self.root
	if not root then
		return
	end
	local from = root.CFrame
	local flat = Vector3.new(target.X, from.Position.Y, target.Z)
	if (flat - from.Position).Magnitude < 0.05 then
		return
	end
	local goal = CFrame.lookAt(from.Position, flat)
	local t = time or 0.35
	if t <= 0 then
		root.CFrame = goal
		return
	end
	local elapsed = 0
	local conn
	conn = RunService.Heartbeat:Connect(function(dt)
		elapsed += dt
		local a = math.clamp(elapsed / t, 0, 1)
		a = a * a * (3 - 2 * a)
		root.CFrame = CFrame.new(root.Position) * from.Rotation:Lerp(goal.Rotation, a)
		if a >= 1 then
			conn:Disconnect()
		end
	end)
	if self.director then
		self.director:trackConnection(conn)
	end
end

-----------------------------------------------------------------------
-- holding a sword
-----------------------------------------------------------------------
function Actor:hand(): BasePart?
	local h = self.model:FindFirstChild("RightHand") or self.model:FindFirstChild("Right Arm")
	if h and h:IsA("BasePart") then
		return h
	end
	return nil
end

function Actor:gripCFrame(gripName: string?): CFrame
	local hand = self:hand()
	local base = CFrame.new(0, -0.15, 0)
	if hand then
		local att = hand:FindFirstChild("RightGripAttachment")
		if att and att:IsA("Attachment") then
			base = CFrame.new(att.Position)
		elseif hand.Name == "Right Arm" then
			base = CFrame.new(0, -1, 0)
		end
	end
	return base * (GRIPS[gripName or "forward"] or GRIPS.forward)
end

-- Where the sword handle would be right now with this grip (world space).
function Actor:gripWorld(gripName: string?): CFrame
	local hand = self:hand()
	if not hand then
		return (self.root and self.root.CFrame or CFrame.new()) * CFrame.new(0, 0, -1)
	end
	return hand.CFrame * self:gripCFrame(gripName)
end

function Actor:hold(sword: Model, gripName: string?)
	local hand = self:hand()
	local handle = sword.PrimaryPart
	if not hand or not handle then
		return
	end
	self:release()
	local grip = gripName or self.grip or "forward"
	for _, d in ipairs(sword:GetDescendants()) do
		if d:IsA("BasePart") then
			d.Anchored = false
			d.CanCollide = false
			d.Massless = true
		end
	end
	local weld = Instance.new("Weld")
	weld.Name = "SwordGrip"
	weld.Part0 = hand
	weld.Part1 = handle
	weld.C0 = self:gripCFrame(grip)
	weld.C1 = CFrame.new()
	weld.Parent = handle
	sword.Parent = self.model
	self.sword = sword
	self.gripWeld = weld
	self.grip = grip
end

function Actor:release(): Model?
	local sword = self.sword
	if self.gripWeld then
		self.gripWeld:Destroy()
	end
	self.sword = nil
	self.gripWeld = nil
	return sword
end

function Actor:setGrip(gripName: string, time: number?)
	self.grip = gripName
	if not self.gripWeld then
		return
	end
	local goal = self:gripCFrame(gripName)
	local t = time or 0.3
	if t <= 0 then
		self.gripWeld.C0 = goal
	else
		self:_tween(self.gripWeld, TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { C0 = goal })
	end
end

return Actors
