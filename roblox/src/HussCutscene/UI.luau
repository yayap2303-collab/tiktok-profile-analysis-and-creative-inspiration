--[[
=======================================================================
  UI                                                   (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > UI
  Used by:        Director (client)
=======================================================================
  Captions, the PART badge, speech bubbles, fades, flashes and the end
  card. All screen text lives inside a centered 9:16 frame, so it is
  framed right whether you record a vertical window or crop the middle
  third of a widescreen recording.

  Speech bubbles are drawn on the screen (not in the 3D world). Every
  frame they follow the character they belong to, keep the same size in
  wide shots and close-ups, stay inside the 9:16 frame, stay under the
  caption, and hide while their character is out of the shot.
--]]

local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local Config = require(script.Parent:WaitForChild("Config"))

local CONFIG = {
	BadgeColor = Color3.fromRGB(230, 30, 40),
	BubbleColor = Color3.fromRGB(255, 255, 255),
	BubbleTextColor = Color3.fromRGB(20, 20, 24),
	ComicColor = Color3.fromRGB(150, 92, 44),
	EmoteColor = Color3.fromRGB(255, 220, 40),
	HintText = "P = play     R = reset     1 / 2 = choose part",

	-- bubble sizes are shares of the 9:16 frame (height for H, width for W)
	SpeechH = 0.068,
	ComicH = 0.1,
	EmoteH = 0.09,
	EmoteW = 0.22,
	BubbleMargin = 0.03, -- gap to the frame edges
	BubbleTop = Config.CaptionY + Config.CaptionHeight / 2 + 0.015, -- bubbles stay below this line (under the caption)
	BubbleOffscreen = 0.2, -- a speaker this far outside the frame hides the bubble
	-- where the bubble points, measured from the part (studs, world space)
	SpeechOffset = Vector3.new(0, 1.3, 0),
	ComicOffset = Vector3.new(0, 1.2, 0),
	EmoteOffset = Vector3.new(0, 0.9, 0),
	EmoteShift = Vector2.new(0.16, -0.02), -- emote sits up and to the right of the head (screen shares)
}

local UI = {}
UI.__index = UI
UI.CONFIG = CONFIG

local function tween(inst: Instance, time: number, goal: { [string]: any }, style: Enum.EasingStyle?, dir: Enum.EasingDirection?): Tween
	local tw = TweenService:Create(inst, TweenInfo.new(time, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), goal)
	tw:Play()
	return tw
end

local function corner(parent: Instance, radius: UDim)
	local c = Instance.new("UICorner")
	c.CornerRadius = radius
	c.Parent = parent
end

local function stroke(parent: Instance, thickness: number, color: Color3, mode: Enum.ApplyStrokeMode?): UIStroke
	local s = Instance.new("UIStroke")
	s.Thickness = thickness
	s.Color = color
	s.LineJoinMode = Enum.LineJoinMode.Round
	s.ApplyStrokeMode = mode or Enum.ApplyStrokeMode.Contextual
	s.Parent = parent
	return s
end

local function label(parent: Instance, name: string, font: Enum.Font): TextLabel
	local l = Instance.new("TextLabel")
	l.Name = name
	l.BackgroundTransparency = 1
	l.Font = font
	l.TextScaled = true
	l.TextWrapped = true
	l.RichText = true
	l.TextColor3 = Color3.new(1, 1, 1)
	l.Text = ""
	l.Parent = parent
	return l
end

local function fullFrame(parent: Instance, name: string, color: Color3, z: number): Frame
	local f = Instance.new("Frame")
	f.Name = name
	f.Size = UDim2.fromScale(1, 1)
	f.BackgroundColor3 = color
	f.BackgroundTransparency = 1
	f.BorderSizePixel = 0
	f.ZIndex = z
	f.Parent = parent
	return f
end

function UI.new(playerGui: PlayerGui)
	local self = setmetatable({}, UI)
	self.tokens = { caption = 0, badge = 0 }
	self.strokes = {}

	local old = playerGui:FindFirstChild("HussCutsceneUI")
	if old then
		old:Destroy()
	end
	local gui = Instance.new("ScreenGui")
	gui.Name = "HussCutsceneUI"
	gui.ResetOnSpawn = false
	gui.IgnoreGuiInset = true
	pcall(function()
		gui.ScreenInsets = Enum.ScreenInsets.None
	end)
	gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
	gui.DisplayOrder = 50
	gui.Parent = playerGui
	self.gui = gui

	local oldBubbles = playerGui:FindFirstChild("HussBubbles")
	if oldBubbles then
		oldBubbles:Destroy()
	end

	-- 9:16 safe frame in the middle of the screen
	local safe = Instance.new("Frame")
	safe.Name = "SafeFrame"
	safe.AnchorPoint = Vector2.new(0.5, 0.5)
	safe.Position = UDim2.fromScale(0.5, 0.5)
	safe.Size = UDim2.fromScale(1, 1)
	safe.BackgroundTransparency = 1
	safe.ZIndex = 5
	safe.Parent = gui
	local ratio = Instance.new("UIAspectRatioConstraint")
	ratio.AspectRatio = 9 / 16
	ratio.AspectType = Enum.AspectType.FitWithinMaxSize
	ratio.DominantAxis = Enum.DominantAxis.Height
	ratio.Parent = safe
	self.safe = safe

	-- speech bubbles (screen space, under the caption)
	local layer = Instance.new("Frame")
	layer.Name = "Bubbles"
	layer.BackgroundTransparency = 1
	layer.Size = UDim2.fromScale(1, 1)
	layer.ZIndex = 5
	layer.Parent = safe
	self.bubbleLayer = layer
	self.bubbles = {}
	pcall(function()
		RunService:UnbindFromRenderStep("HussBubbles")
	end)
	RunService:BindToRenderStep("HussBubbles", Enum.RenderPriority.Camera.Value + 2, function()
		self:_updateBubbles()
	end)

	-- caption
	local cap = label(safe, "Caption", Config.CaptionFont)
	cap.AnchorPoint = Vector2.new(0.5, 0.5)
	cap.Position = UDim2.fromScale(0.5, Config.CaptionY)
	cap.Size = UDim2.fromScale(0.92, Config.CaptionHeight)
	cap.TextColor3 = Config.CaptionColor
	cap.Visible = false
	cap.ZIndex = 6
	local capStroke = stroke(cap, 5, Config.CaptionStrokeColor)
	local capScale = Instance.new("UIScale")
	capScale.Parent = cap
	self.caption = cap
	self.captionStroke = capStroke
	self.captionScale = capScale
	table.insert(self.strokes, { capStroke, Config.CaptionStroke })

	-- PART badge
	local badge = Instance.new("Frame")
	badge.Name = "Badge"
	badge.AnchorPoint = Vector2.new(0.5, 0.5)
	badge.Position = UDim2.fromScale(0.5, 0.06)
	badge.Size = UDim2.fromScale(0.3, 0.046)
	badge.BackgroundColor3 = CONFIG.BadgeColor
	badge.BorderSizePixel = 0
	badge.Visible = false
	badge.ZIndex = 6
	badge.Parent = safe
	corner(badge, UDim.new(0.3, 0))
	local badgeStroke = stroke(badge, 3, Color3.new(1, 1, 1), Enum.ApplyStrokeMode.Border)
	table.insert(self.strokes, { badgeStroke, 0.0028 })
	local badgeText = label(badge, "Text", Enum.Font.GothamBlack)
	badgeText.Size = UDim2.fromScale(0.86, 0.72)
	badgeText.AnchorPoint = Vector2.new(0.5, 0.5)
	badgeText.Position = UDim2.fromScale(0.5, 0.5)
	badgeText.ZIndex = 7
	local badgeScale = Instance.new("UIScale")
	badgeScale.Parent = badge
	self.badge = badge
	self.badgeText = badgeText
	self.badgeScale = badgeScale

	-- fade, flash, end card (full screen, above everything)
	self.flashFrame = fullFrame(gui, "Flash", Color3.new(1, 1, 1), 20)
	self.fadeFrame = fullFrame(gui, "Fade", Color3.new(0, 0, 0), 21)
	local endFrame = fullFrame(gui, "EndCard", Color3.new(0, 0, 0), 22)
	endFrame.Visible = false
	self.endFrame = endFrame
	local endSafe = safe:Clone()
	for _, c in ipairs(endSafe:GetChildren()) do
		if not c:IsA("UIAspectRatioConstraint") then
			c:Destroy()
		end
	end
	endSafe.Name = "EndSafe"
	endSafe.ZIndex = 23
	endSafe.Parent = endFrame
	local title = label(endSafe, "Title", Config.EndCardFont)
	title.AnchorPoint = Vector2.new(0.5, 0.5)
	title.Position = UDim2.fromScale(0.5, 0.41)
	title.Size = UDim2.fromScale(0.9, 0.14)
	title.TextColor3 = Color3.fromRGB(255, 214, 40)
	title.ZIndex = 24
	local titleStroke = stroke(title, 5, Color3.new(0, 0, 0))
	table.insert(self.strokes, { titleStroke, 0.004 })
	local titleScale = Instance.new("UIScale")
	titleScale.Parent = title
	local sub = label(endSafe, "Subtitle", Config.EndCardFont)
	sub.AnchorPoint = Vector2.new(0.5, 0.5)
	sub.Position = UDim2.fromScale(0.5, 0.54)
	sub.Size = UDim2.fromScale(0.82, 0.06)
	sub.ZIndex = 24
	local subScale = Instance.new("UIScale")
	subScale.Parent = sub
	local pill = Instance.new("Frame")
	pill.Name = "Follow"
	pill.AnchorPoint = Vector2.new(0.5, 0.5)
	pill.Position = UDim2.fromScale(0.5, 0.65)
	pill.Size = UDim2.fromScale(0.42, 0.065)
	pill.BackgroundColor3 = CONFIG.BadgeColor
	pill.BorderSizePixel = 0
	pill.ZIndex = 24
	pill.Parent = endSafe
	corner(pill, UDim.new(0.5, 0))
	local pillText = label(pill, "Text", Enum.Font.GothamBlack)
	pillText.AnchorPoint = Vector2.new(0.5, 0.5)
	pillText.Position = UDim2.fromScale(0.5, 0.5)
	pillText.Size = UDim2.fromScale(0.8, 0.62)
	pillText.Text = "+ FOLLOW"
	pillText.ZIndex = 25
	local pillScale = Instance.new("UIScale")
	pillScale.Parent = pill
	self.endTitle, self.endTitleScale = title, titleScale
	self.endSub, self.endSubScale = sub, subScale
	self.endPill, self.endPillScale = pill, pillScale

	-- idle helpers (hidden while playing)
	local hint = label(gui, "Hint", Enum.Font.GothamBold)
	hint.AnchorPoint = Vector2.new(0.5, 1)
	hint.Position = UDim2.new(0.5, 0, 1, -12)
	hint.Size = UDim2.new(0.6, 0, 0, 26)
	hint.Text = CONFIG.HintText
	hint.TextTransparency = 0.15
	hint.ZIndex = 30
	stroke(hint, 2, Color3.new(0, 0, 0))
	self.hint = hint
	local guides = {}
	for i, x in ipairs({ 0, 1 }) do
		local g = Instance.new("Frame")
		g.Name = "CropGuide" .. i
		g.AnchorPoint = Vector2.new(1 - x, 0) -- just outside the 9:16 frame
		g.Position = UDim2.fromScale(x, 0)
		g.Size = UDim2.new(0, 2, 1, 0)
		g.BackgroundColor3 = Color3.fromRGB(255, 60, 60)
		g.BackgroundTransparency = 0.3
		g.BorderSizePixel = 0
		g.ZIndex = 30
		g.Parent = safe
		guides[i] = g
	end
	self.guides = guides

	-- outline thickness follows the screen size
	local function resize()
		local h = safe.AbsoluteSize.Y
		for _, pair in ipairs(self.strokes) do
			pair[1].Thickness = math.max(1.5, h * pair[2])
		end
	end
	safe:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize)
	resize()
	return self
end

-----------------------------------------------------------------------
-- captions
-----------------------------------------------------------------------
function UI:hideCaption(time: number?)
	local cap = self.caption
	if not cap.Visible then
		return
	end
	local t = time or 0.15
	tween(self.captionScale, t, { Scale = 0.85 })
	tween(cap, t, { TextTransparency = 1 })
	local tw = tween(self.captionStroke, t, { Transparency = 1 })
	local token = self.tokens.caption
	tw.Completed:Once(function()
		if self.tokens.caption == token then
			cap.Visible = false
		end
	end)
end

function UI:caption(text: string, time: number?, color: Color3?)
	self.tokens.caption += 1
	local token = self.tokens.caption
	if text == nil or text == "" then
		self:hideCaption()
		return
	end
	local cap = self.caption
	cap.Text = text
	cap.TextColor3 = color or Config.CaptionColor
	cap.TextTransparency = 1
	self.captionStroke.Transparency = 1
	self.captionScale.Scale = 0.35
	cap.Visible = true
	tween(self.captionScale, 0.3, { Scale = 1 }, Enum.EasingStyle.Back)
	tween(cap, 0.1, { TextTransparency = 0 })
	tween(self.captionStroke, 0.1, { Transparency = 0 })
	if time and time > 0 then
		task.delay(time, function()
			if self.tokens.caption == token and cap.Parent then
				self:hideCaption()
			end
		end)
	end
end

function UI:badgeShow(text: string, color: Color3?, time: number?)
	self.tokens.badge += 1
	local token = self.tokens.badge
	self.badgeText.Text = text
	self.badge.BackgroundColor3 = color or CONFIG.BadgeColor
	self.badgeScale.Scale = 0.2
	self.badge.Visible = true
	tween(self.badgeScale, 0.35, { Scale = 1 }, Enum.EasingStyle.Back)
	if time and time > 0 then
		task.delay(time, function()
			if self.tokens.badge == token and self.badge.Parent then
				local tw = tween(self.badgeScale, 0.15, { Scale = 0 })
				tw.Completed:Once(function()
					if self.tokens.badge == token then
						self.badge.Visible = false
					end
				end)
			end
		end)
	end
end

-----------------------------------------------------------------------
-- speech bubbles above characters (or any part)
-----------------------------------------------------------------------
local function plainLength(text: string): number
	local plain = text:gsub("<[^>]->", "")
	return utf8.len(plain) or #plain
end

-- style: "speech" (white bubble), "comic" (big outlined word like SPLAT!),
--        "emote" (big ?! next to the head)
-- opts (all optional):
--   offset = Vector3   where the bubble points, in studs from the part
--   shift  = Vector2   extra move on screen (0.1 = a tenth of the frame)
--   size   = number    1 = normal, 1.3 = bigger
function UI:bubble(part: BasePart, text: string, time: number?, style: string?, opts: { [string]: any }?)
	local st = style or "speech"
	local o = opts or {}
	local k = math.clamp(tonumber(o.size) or 1, 0.4, 2)
	local len = plainLength(text)
	local px = math.max(self.safe.AbsoluteSize.Y, 200)

	local w, h, anchorY, offset, shift
	if st == "speech" then
		h = CONFIG.SpeechH * k
		w = math.clamp(len * 0.036 + 0.12, 0.26, 0.86) * k
		anchorY = 1 -- the tail tip points at the speaker
		offset = CONFIG.SpeechOffset
		shift = Vector2.zero
	elseif st == "comic" then
		h = CONFIG.ComicH * k
		w = math.clamp(len * 0.07 + 0.12, 0.3, 0.86) * k
		anchorY = 0.5
		offset = CONFIG.ComicOffset
		shift = Vector2.zero
	else
		h = CONFIG.EmoteH * k
		w = CONFIG.EmoteW * k
		anchorY = 0.5
		offset = CONFIG.EmoteOffset
		shift = CONFIG.EmoteShift
	end
	w = math.min(w, 0.9)
	h = math.min(h, 0.4)
	if typeof(o.offset) == "Vector3" then
		offset = o.offset
	end
	if typeof(o.shift) == "Vector2" then
		shift = o.shift
	end

	local frame = Instance.new("Frame")
	frame.Name = "Bubble"
	frame.AnchorPoint = Vector2.new(0.5, anchorY)
	frame.Size = UDim2.fromScale(w, h)
	frame.Position = UDim2.fromScale(0.5, 0.5)
	frame.BackgroundTransparency = 1
	frame.Visible = false
	frame.ZIndex = 5
	frame.Parent = self.bubbleLayer
	local scale = Instance.new("UIScale")
	scale.Scale = 0.2
	scale.Parent = frame

	if st == "speech" then
		local tail = Instance.new("Frame")
		tail.Name = "Tail"
		tail.AnchorPoint = Vector2.new(0.5, 0.5)
		tail.Position = UDim2.fromScale(0.5, 0.86)
		tail.SizeConstraint = Enum.SizeConstraint.RelativeYY
		tail.Size = UDim2.fromScale(0.3, 0.3)
		tail.Rotation = 45
		tail.BackgroundColor3 = CONFIG.BubbleColor
		tail.BorderSizePixel = 0
		tail.ZIndex = 5
		tail.Parent = frame
		stroke(tail, math.max(1.5, px * 0.0022), Color3.new(0, 0, 0), Enum.ApplyStrokeMode.Border)
		local box = Instance.new("Frame")
		box.Name = "Box"
		box.Size = UDim2.fromScale(1, 0.78)
		box.BackgroundColor3 = CONFIG.BubbleColor
		box.BorderSizePixel = 0
		box.ZIndex = 6
		box.Parent = frame
		corner(box, UDim.new(0.3, 0))
		stroke(box, math.max(1.5, px * 0.0022), Color3.new(0, 0, 0), Enum.ApplyStrokeMode.Border)
		local l = label(box, "Text", Config.BubbleFont)
		l.AnchorPoint = Vector2.new(0.5, 0.5)
		l.Position = UDim2.fromScale(0.5, 0.5)
		l.Size = UDim2.fromScale(0.88, 0.7)
		l.TextColor3 = CONFIG.BubbleTextColor
		l.Text = text
		l.ZIndex = 7
	else
		local l = label(frame, "Text", st == "comic" and Enum.Font.FredokaOne or Enum.Font.GothamBlack)
		l.Size = UDim2.fromScale(1, 1)
		l.Text = text
		l.TextColor3 = st == "comic" and CONFIG.ComicColor or CONFIG.EmoteColor
		l.Rotation = st == "comic" and -8 or 10
		l.ZIndex = 6
		stroke(l, math.max(2, px * (st == "comic" and 0.0045 or 0.004)), st == "comic" and Color3.new(1, 1, 1) or Color3.new(0, 0, 0))
	end

	local record = {
		frame = frame,
		part = part,
		offset = offset,
		shift = shift,
		w = w,
		h = h,
		anchorY = anchorY,
	}
	table.insert(self.bubbles, record)
	self:_updateBubbles()

	tween(scale, 0.3, { Scale = 1 }, Enum.EasingStyle.Back)
	local life = time or 2.2
	task.delay(life, function()
		if frame.Parent then
			local tw = tween(scale, 0.15, { Scale = 0 }, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			tw.Completed:Once(function()
				frame:Destroy()
			end)
		end
	end)
	return frame
end

-- Runs every frame, right after the camera moves.
function UI:_updateBubbles()
	local list = self.bubbles
	if #list == 0 then
		return
	end
	local cam = workspace.CurrentCamera
	local size = self.safe.AbsoluteSize
	if not cam or size.X < 1 or size.Y < 1 then
		return
	end
	local origin = self.safe.AbsolutePosition - self.gui.AbsolutePosition
	local m = CONFIG.BubbleMargin
	local far = CONFIG.BubbleOffscreen
	local placed = {}
	local i = 1
	while i <= #list do
		local b = list[i]
		local frame = b.frame
		if not frame.Parent then
			table.remove(list, i)
			continue
		end
		i += 1
		local part = b.part
		if not (part and part.Parent) then
			frame.Visible = false
			continue
		end
		-- is the speaker in this shot?
		local pc = cam:WorldToViewportPoint(part.Position)
		local pu = (pc.X - origin.X) / size.X
		local pv = (pc.Y - origin.Y) / size.Y
		if pc.Z <= 0 or pu < -far or pu > 1 + far or pv < -far or pv > 1 + far then
			frame.Visible = false
			continue
		end
		-- where the bubble points
		local p = cam:WorldToViewportPoint(part.Position + b.offset)
		local shift: Vector2 = b.shift
		local u: number = (p.X - origin.X) / size.X + shift.X
		local v: number = (p.Y - origin.Y) / size.Y + shift.Y
		if p.Z <= 0 then
			u, v = pu + shift.X, 0
		end
		-- keep it inside the 9:16 frame and under the caption
		u = math.clamp(u, m + b.w / 2, 1 - m - b.w / 2)
		local top = math.clamp(v - b.h * b.anchorY, CONFIG.BubbleTop, math.max(CONFIG.BubbleTop, 1 - m - b.h))
		-- do not cover a bubble that is already on screen
		for _ = 1, 4 do
			local moved = false
			for _, r in ipairs(placed) do
				local overlapX = math.abs(u - r.u) < (b.w + r.w) / 2
				local overlapY = top < r.top + r.h and top + b.h > r.top
				if overlapX and overlapY then
					top = r.top + r.h + 0.01
					moved = true
				end
			end
			if not moved then
				break
			end
		end
		table.insert(placed, { u = u, top = top, w = b.w, h = b.h })
		frame.Position = UDim2.fromScale(u, top + b.h * b.anchorY)
		frame.Visible = true
	end
end

-----------------------------------------------------------------------
-- fades, flashes, end card
-----------------------------------------------------------------------
function UI:fade(to: number, time: number?, color: Color3?)
	self.fadeFrame.BackgroundColor3 = color or Color3.new(0, 0, 0)
	tween(self.fadeFrame, time or 0.4, { BackgroundTransparency = 1 - to }, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
end

function UI:flash(color: Color3?, time: number?)
	local f = self.flashFrame
	f.BackgroundColor3 = color or Color3.new(1, 1, 1)
	f.BackgroundTransparency = 0.15
	tween(f, time or 0.25, { BackgroundTransparency = 1 })
end

function UI:endCard(title: string, subtitle: string)
	self:hideCaption(0.1)
	self.badge.Visible = false
	local ef = self.endFrame
	ef.BackgroundTransparency = 0
	ef.Visible = true
	self.endTitle.Text = title
	self.endSub.Text = subtitle
	self.endTitleScale.Scale = 0
	self.endSubScale.Scale = 0
	self.endPillScale.Scale = 0
	tween(self.endTitleScale, 0.4, { Scale = 1 }, Enum.EasingStyle.Back)
	task.delay(0.35, function()
		if ef.Visible then
			tween(self.endSubScale, 0.35, { Scale = 1 }, Enum.EasingStyle.Back)
		end
	end)
	task.delay(0.75, function()
		if ef.Visible then
			local pop = tween(self.endPillScale, 0.35, { Scale = 1 }, Enum.EasingStyle.Back)
			pop.Completed:Once(function()
				if ef.Visible then
					local pulse = TweenService:Create(self.endPillScale, TweenInfo.new(0.55, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Scale = 1.1 })
					pulse:Play()
					self.pulse = pulse
				end
			end)
		end
	end)
end

-----------------------------------------------------------------------
-- state
-----------------------------------------------------------------------
-- Text of the small hint at the bottom (nil = the normal key hint).
function UI:setHint(text: string?)
	self.hint.Text = text or CONFIG.HintText
	self.hint.Visible = true
end

function UI:setIdle(idle: boolean)
	self.hint.Visible = idle and Config.ShowHint
	local wide = self.safe.AbsoluteSize.X < self.gui.AbsoluteSize.X - 4
	for _, g in ipairs(self.guides) do
		g.Visible = idle and Config.ShowCropGuides and wide
	end
end

function UI:clear()
	self.tokens.caption += 1
	self.tokens.badge += 1
	self.caption.Visible = false
	self.badge.Visible = false
	self.endFrame.Visible = false
	if self.pulse then
		self.pulse:Cancel()
		self.pulse = nil
	end
	self.fadeFrame.BackgroundTransparency = 1
	self.flashFrame.BackgroundTransparency = 1
	for _, b in ipairs(self.bubbles) do
		b.frame:Destroy()
	end
	table.clear(self.bubbles)
	self.bubbleLayer:ClearAllChildren()
end

function UI:destroy()
	pcall(function()
		RunService:UnbindFromRenderStep("HussBubbles")
	end)
	self.gui:Destroy()
end

return UI
