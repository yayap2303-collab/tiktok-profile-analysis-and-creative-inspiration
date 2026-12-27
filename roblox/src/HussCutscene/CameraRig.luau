--[[
=======================================================================
  CameraRig                                            (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > CameraRig
  Used by:        Director (client)
=======================================================================
  A scriptable camera with cuts, smooth moves (TweenService), follow
  shots, zoom punches and a shake that is layered on top of any move.
  Framing tip: Roblox's FieldOfView is vertical. At FOV 70 the middle
  third of a widescreen picture (the 9:16 crop) shows about 21 degrees
  to each side of the center, so keep the action close to the middle.
--]]

local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local CONFIG = {
	RenderName = "HussCutsceneCamera",
	FollowSharpness = 8, -- higher = follow shots stick tighter
	ShakeMove = 0.35, -- studs of movement at shake intensity 1
	ShakeTurn = 1.8, -- degrees of rotation at shake intensity 1
}

local CameraRig = {}
CameraRig.__index = CameraRig
CameraRig.CONFIG = CONFIG

function CameraRig.new()
	local self = setmetatable({}, CameraRig)
	self.base = Instance.new("CFrameValue")
	self.base.Value = CFrame.new(0, 10, 30)
	self.fov = Instance.new("NumberValue")
	self.fov.Value = 60
	self.punch = Instance.new("NumberValue")
	self.punch.Value = 0
	self.active = false
	self.clock = 0
	self.shakeAmp = 0
	self.shakeTime = 0
	self.shakeLeft = 0
	self.followFn = nil :: (() -> CFrame?)?
	self.tweens = {}
	RunService:BindToRenderStep(CONFIG.RenderName, Enum.RenderPriority.Camera.Value + 1, function(dt)
		self:_step(dt)
	end)
	return self
end

function CameraRig:_step(dt: number)
	if not self.active then
		return
	end
	local cam = workspace.CurrentCamera
	if not cam then
		return
	end
	if cam.CameraType ~= Enum.CameraType.Scriptable then
		cam.CameraType = Enum.CameraType.Scriptable
	end
	self.clock += dt
	if self.followFn then
		local ok, goal = pcall(self.followFn)
		if ok and goal then
			local a = 1 - math.exp(-dt * CONFIG.FollowSharpness)
			self.base.Value = self.base.Value:Lerp(goal, a)
		end
	end
	local cf = self.base.Value
	if self.shakeLeft > 0 then
		self.shakeLeft = math.max(0, self.shakeLeft - dt)
		local k = self.shakeAmp * (self.shakeLeft / math.max(self.shakeTime, 0.01))
		local t = self.clock * 22
		local move = Vector3.new(math.noise(t, 0.3, 1.7), math.noise(2.1, t, 0.4), math.noise(0.9, 4.2, t)) * CONFIG.ShakeMove * k
		local turn = math.rad(CONFIG.ShakeTurn) * k
		cf = cf * CFrame.new(move) * CFrame.Angles(math.noise(t, 7.7, 2.2) * turn, math.noise(3.3, t, 9.1) * turn, math.noise(5.5, 1.1, t) * turn * 1.3)
	end
	cam.CFrame = cf
	cam.FieldOfView = math.clamp(self.fov.Value + self.punch.Value, 5, 110)
end

function CameraRig:_cancel()
	for _, tw in ipairs(self.tweens) do
		tw:Cancel()
	end
	table.clear(self.tweens)
	self.followFn = nil
end

-- Jump straight to a shot.
function CameraRig:cut(cf: CFrame, fov: number?)
	self:_cancel()
	self.base.Value = cf
	if fov then
		self.fov.Value = fov
	end
	self.active = true
end

-- Glide to a shot over `time` seconds.
function CameraRig:move(cf: CFrame, fov: number?, time: number, style: Enum.EasingStyle?, dir: Enum.EasingDirection?)
	self:_cancel()
	self.active = true
	local info = TweenInfo.new(time, style or Enum.EasingStyle.Sine, dir or Enum.EasingDirection.InOut)
	local a = TweenService:Create(self.base, info, { Value = cf })
	a:Play()
	table.insert(self.tweens, a)
	if fov then
		local b = TweenService:Create(self.fov, info, { Value = fov })
		b:Play()
		table.insert(self.tweens, b)
	end
end

-- Keep re-aiming every frame (for moving subjects).
function CameraRig:follow(fn: () -> CFrame?, fov: number?, fovTime: number?)
	self:_cancel()
	self.active = true
	self.followFn = fn
	if fov then
		local b = TweenService:Create(self.fov, TweenInfo.new(fovTime or 0.5, Enum.EasingStyle.Sine), { Value = fov })
		b:Play()
		table.insert(self.tweens, b)
	end
end

function CameraRig:shake(intensity: number, time: number)
	self.shakeAmp = intensity
	self.shakeTime = time
	self.shakeLeft = time
end

-- Quick zoom kick: FOV jumps by -amount and settles back.
function CameraRig:zoomPunch(amount: number, time: number?)
	self.punch.Value = -amount
	TweenService:Create(self.punch, TweenInfo.new(time or 0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Value = 0 }):Play()
end

function CameraRig:stopEffects()
	self.shakeLeft = 0
	self.punch.Value = 0
end

-- Hand the camera back to Roblox (not used while recording).
function CameraRig:release()
	self:_cancel()
	self.active = false
	local cam = workspace.CurrentCamera
	if cam then
		cam.CameraType = Enum.CameraType.Custom
	end
end

function CameraRig:destroy()
	self:release()
	RunService:UnbindFromRenderStep(CONFIG.RenderName)
end

return CameraRig
