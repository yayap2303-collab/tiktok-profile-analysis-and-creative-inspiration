--[[
=======================================================================
  Timelines > Part1                                    (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Timelines > Part1
=======================================================================
  "In this town everyone got a legendary sword... except me" - PART 1
  About 43 seconds. Every line in `steps` is one thing that happens at
  time t (seconds after you press P). Change a number, press R, press
  P again to see it. The list of actions is at the top of Director.
--]]

local Config = require(script.Parent.Parent:WaitForChild("Config"))

local V = Vector3.new
local V2 = Vector2.new
local RGB = Color3.fromRGB

local CONFIG = {
	Length = 43, -- seconds (the end card stays on screen until then)
	Hero = Config.HeroName, -- "Huss" (set in Config)
	HookText = 'In this town everyone got a legendary sword... <font color="#FFD23F">except me</font>',
	EndTitle = "PART 2 TOMORROW",
	EndSubtitle = "Follow so you don't miss it",
}

-- Where everyone stands (the kids face +Z, towards the camera).
local FIRE, ICE, REX, HUSS = V(-4.8, 0, 0), V(-1.6, 0, 0), V(1.6, 0, 0), V(4.8, 0, 0)
local FRONT = V(0, 0, 30) -- a point in front of the line, used for "face"

local T = {}
T.length = CONFIG.Length

T.groups = {
	Kids = { "FireKid", "IceKid", "Rex" },
	Crowd = { "Crowd1", "Crowd2", "Crowd3", "Crowd4", "Crowd5" },
	Others = { "Kids", "Crowd" },
}

T.setup = {
	lighting = "Day",
	camera = { pos = V(0, 10.5, 30), look = V(0, 3.6, -6), fov = 60 },
	actors = {
		FireKid = { pos = FIRE, face = FIRE + FRONT },
		IceKid = { pos = ICE, face = ICE + FRONT },
		Rex = { pos = REX, face = REX + FRONT },
		[CONFIG.Hero] = { pos = HUSS, face = HUSS + FRONT },
		Crowd1 = { pos = V(-8.5, 0, -11), face = V(0, 0, 10) },
		Crowd2 = { pos = V(-4, 0, -12.5), face = V(0, 0, 10) },
		Crowd3 = { pos = V(0.6, 0, -11.5), face = V(0, 0, 10) },
		Crowd4 = { pos = V(5, 0, -12.5), face = V(0, 0, 10) },
		Crowd5 = { pos = V(9, 0, -11), face = V(0, 0, 10) },
	},
}

T.steps = {
	------------------------------------------------------------------
	-- 0-3 s: the town square
	------------------------------------------------------------------
	{ t = 0.00, action = "camera", pos = V(0, 6.2, 22.5), look = V(0, 3.4, -3), fov = 58, time = 3.0 },
	{ t = 0.00, action = "sound", name = "Music", loop = true, fadeIn = 1 },
	{ t = 0.10, action = "badge", text = "PART 1" },
	{ t = 0.15, action = "caption", text = CONFIG.HookText, time = 2.75 },

	------------------------------------------------------------------
	-- 3-11 s: the sword ceremony
	------------------------------------------------------------------
	{ t = 2.95, action = "anim", who = "Crowd", name = "cheer" },
	-- FIRE
	{ t = 3.00, action = "camera", target = "FireKid", part = "Head", front = 7.5, up = -2.3, side = 1.2, lookUp = 1.4, fov = 55 },
	{ t = 3.02, action = "camera", target = "FireKid", part = "Head", front = 6.6, up = -2.1, side = 1.0, lookUp = 1.2, fov = 52, time = 2.5 },
	{ t = 3.10, action = "swordDrop", who = "FireKid", sword = "Fire", time = 0.9, thenPose = "raise" },
	{ t = 4.00, action = "caption", text = "FIRE SWORD!", color = RGB(255, 140, 40), time = 1.5 },
	{ t = 4.00, action = "sound", name = "Sparkle" },
	{ t = 4.05, action = "shake", intensity = 0.25, time = 0.25 },
	{ t = 5.20, action = "pose", who = "FireKid", name = "hold", time = 0.4 },
	-- ICE
	{ t = 5.60, action = "camera", target = "IceKid", part = "Head", front = 7.5, up = -2.3, side = -1.2, lookUp = 1.4, fov = 55 },
	{ t = 5.62, action = "camera", target = "IceKid", part = "Head", front = 6.6, up = -2.1, side = -1.0, lookUp = 1.2, fov = 52, time = 2.5 },
	{ t = 5.70, action = "swordDrop", who = "IceKid", sword = "Ice", time = 0.9, thenPose = "raise" },
	{ t = 6.60, action = "caption", text = "ICE SWORD!", color = RGB(130, 220, 255), time = 1.5 },
	{ t = 6.60, action = "sound", name = "Sparkle", speed = 1.2 },
	{ t = 6.65, action = "shake", intensity = 0.25, time = 0.25 },
	{ t = 6.70, action = "anim", who = "Crowd", name = "cheer" },
	{ t = 7.80, action = "pose", who = "IceKid", name = "hold", time = 0.4 },
	-- LIGHTNING (Rex)
	{ t = 8.20, action = "camera", target = "Rex", part = "Head", front = 6.4, up = -2.7, side = 1.8, lookUp = 1.4, fov = 50 },
	{ t = 8.30, action = "swordDrop", who = "Rex", sword = "Lightning", time = 0.9, thenPose = "raise" },
	{ t = 9.20, action = "caption", text = "LIGHTNING SWORD!", color = RGB(255, 230, 60), time = 1.6 },
	{ t = 9.20, action = "flash", color = RGB(255, 250, 200), time = 0.2 },
	{ t = 9.20, action = "shake", intensity = 0.45, time = 0.4 },
	{ t = 9.20, action = "sound", name = "Zap" },
	{ t = 9.85, action = "pose", who = "Rex", name = "flex", time = 0.45 },
	{ t = 9.85, action = "camera", target = "Rex", part = "Head", front = 4.0, up = -0.2, side = 0.9, lookUp = 0.3, fov = 44, time = 1.0 },
	{ t = 10.25, action = "bubble", who = "Rex", text = "Too easy.", time = 1.5 },
	{ t = 10.45, action = "glint", who = "Rex" },

	------------------------------------------------------------------
	-- 11-16 s: "And Huss gets..."
	------------------------------------------------------------------
	{ t = 11.00, action = "camera", target = CONFIG.Hero, part = "Head", front = 7, up = -1.0, side = -1.0, lookUp = 0, fov = 46 },
	{ t = 11.02, action = "camera", target = CONFIG.Hero, part = "Head", front = 5.6, up = -0.8, side = -0.8, lookUp = 0.05, fov = 44, time = 1.6 },
	{ t = 11.00, action = "caption", text = "And " .. CONFIG.Hero .. " gets...", time = 2.3 },
	{ t = 11.00, action = "sound", name = "Drumroll" },
	{ t = 11.00, action = "pose", who = CONFIG.Hero, name = "hopeful", time = 0.5 },
	{ t = 12.60, action = "camera", target = CONFIG.Hero, part = "Head", front = 9.5, up = -2.2, side = 2.4, lookUp = -1.3, fov = 55 },
	{ t = 12.70, action = "swordDrop", who = CONFIG.Hero, sword = "Mud", mode = "ground", front = 2.2, time = 0.75, soundSpeed = 0.8 },
	{ t = 13.45, action = "bubble", who = "MudSword", text = "SPLAT!", style = "comic", time = 1.2 },
	{ t = 13.90, action = "camera", target = CONFIG.Hero, part = "Head", front = 3.6, up = 0.1, lookUp = 0.05, fov = 44 },
	{ t = 13.90, action = "zoomPunch", amount = 8, time = 0.25 },
	{ t = 13.90, action = "shake", intensity = 0.25, time = 0.3 },
	{ t = 13.90, action = "pose", who = CONFIG.Hero, name = "shocked", time = 0.15 },
	{ t = 14.00, action = "bubble", who = CONFIG.Hero, text = "?!", style = "emote", time = 1.4 },
	{ t = 14.10, action = "caption", text = '...a <font color="#C98A4B">MUD</font> sword?!', time = 1.9 },
	{ t = 14.10, action = "sound", name = "Pop" },

	------------------------------------------------------------------
	-- 16-22 s: everyone laughs
	------------------------------------------------------------------
	{ t = 15.70, action = "hold", who = CONFIG.Hero, sword = "MudSword", grip = "forwardDown" },
	{ t = 15.75, action = "pose", who = CONFIG.Hero, name = "lowHold", time = 0.2 },
	{ t = 15.80, action = "face", who = "Others", toward = CONFIG.Hero, time = 0.3 },
	-- the kids laugh (camera on Fire Kid and Ice Kid)
	{ t = 16.00, action = "camera", pos = V(6.4, 4.0, 11.5), look = V(-1.4, 3.6, 0), fov = 50 },
	{ t = 16.02, action = "camera", pos = V(5.8, 3.9, 10.2), look = V(-1.4, 3.6, 0), fov = 48, time = 1.85 },
	{ t = 16.00, action = "pose", who = "Kids", name = "lowHold", time = 0.3 },
	{ t = 16.00, action = "anim", who = "Kids", name = "laugh", loop = true },
	{ t = 16.00, action = "anim", who = "Crowd", name = "laugh", loop = true },
	{ t = 16.00, action = "sound", name = "CrowdLaugh" },
	{ t = 16.20, action = "bubble", who = "FireKid", text = "HAHAHA", time = 1.2 },
	{ t = 16.75, action = "bubble", who = "IceKid", text = "A DIRT STICK?", time = 1.1, shift = V2(0.14, 0) },
	-- Rex points at Huss
	{ t = 17.85, action = "camera", pos = V(5.6, 4.2, 3.2), look = V(1.6, 4.3, 0), fov = 46 },
	{ t = 17.87, action = "camera", pos = V(5.2, 4.2, 2.9), look = V(1.6, 4.3, 0), fov = 44, time = 1.55 },
	{ t = 17.85, action = "stopAnim", who = "Rex", name = "laugh", fade = 0.15 },
	{ t = 17.85, action = "anim", who = "Rex", name = "point" },
	{ t = 18.00, action = "bubble", who = "Rex", text = "Nice mud, loser!", time = 1.4 },
	{ t = 18.90, action = "anim", who = "Rex", name = "laugh", loop = true },
	-- Huss looks down
	{ t = 19.40, action = "caption", text = "Everyone laughed...", time = 2.2 },
	{ t = 19.45, action = "camera", target = CONFIG.Hero, part = "Head", front = 5.2, up = 2.6, side = 0.6, lookUp = -0.3, fov = 46 },
	{ t = 19.47, action = "camera", target = CONFIG.Hero, part = "Head", front = 4.4, up = 2.2, side = 0.5, lookUp = -0.3, fov = 44, time = 2.3 },
	{ t = 19.45, action = "pose", who = CONFIG.Hero, name = "sadHold", time = 0.8 },

	------------------------------------------------------------------
	-- 22-29 s: that night, alone
	------------------------------------------------------------------
	{ t = 21.50, action = "stopAnim", who = "Others", name = "laugh", fade = 0.3 },
	{ t = 21.50, action = "stopSound", name = "CrowdLaugh", fade = 1 },
	{ t = 21.60, action = "walk", who = "Kids", to = { V(-30, 0, 6), V(-30, 0, -4), V(-28, 0, 14) } },
	{ t = 21.60, action = "walk", who = "Crowd", to = { V(-34, 0, -20), V(-30, 0, -26), V(30, 0, -26), V(34, 0, -20), V(34, 0, -8) } },
	{ t = 21.80, action = "camera", pos = V(2.0, 4.6, 12.5), look = V(4.6, 3.4, 0), fov = 50 },
	{ t = 21.82, action = "camera", pos = V(3.0, 4.2, 9.5), look = V(4.7, 3.3, 0), fov = 46, time = 3.4 },
	{ t = 21.80, action = "lighting", preset = "Night", time = 2.6 },
	{ t = 22.00, action = "caption", text = "That night, alone...", time = 2.8 },
	{ t = 22.60, action = "sound", name = "NightAmbience", loop = true, fadeIn = 1.5 },
	{ t = 24.60, action = "hide", who = "Others" },
	{ t = 25.20, action = "camera", target = CONFIG.Hero, part = "Head", front = 4.6, up = -1.6, side = -1.4, lookUp = 0.15, fov = 44 },
	{ t = 25.22, action = "camera", target = CONFIG.Hero, part = "Head", front = 3.8, up = -1.4, side = -1.1, lookUp = 0.2, fov = 42, time = 3.3 },
	{ t = 25.30, action = "caption", text = '"Maybe I\'m just not special..."', color = RGB(210, 225, 255), time = 3.1 },
	{ t = 26.40, action = "pose", who = CONFIG.Hero, name = "lookSword", time = 1.4 },

	------------------------------------------------------------------
	-- 29-35 s: the eye
	------------------------------------------------------------------
	{ t = 28.60, action = "camera", target = "MudSword", part = "Blade", front = 2.4, up = 0.6, lookUp = 0.6, fov = 40 },
	{ t = 28.62, action = "camera", target = "MudSword", part = "Blade", front = 1.7, up = 0.6, lookUp = 0.6, fov = 34, time = 2.6 },
	{ t = 28.60, action = "dof", on = true, focus = 2.2, radius = 0.9, far = 0.75 },
	{ t = 29.80, action = "swordTwitch", sword = "MudSword", strength = 0.7, time = 0.3 },
	{ t = 30.60, action = "swordTwitch", sword = "MudSword", strength = 1.2, time = 0.35 },
	{ t = 31.30, action = "dragonEye", sword = "MudSword", mode = "open", time = 0.5 },
	{ t = 31.30, action = "sound", name = "Sting" },
	{ t = 31.30, action = "shake", intensity = 0.7, time = 0.7 },
	{ t = 31.30, action = "flash", color = RGB(255, 140, 30), time = 0.25 },
	{ t = 31.30, action = "zoomPunch", amount = 6, time = 0.3 },
	{ t = 31.40, action = "caption", text = '...wait. <font color="#FF8A00">WHAT?!</font>', time = 2.9 },
	{ t = 32.50, action = "dof", on = false },
	{ t = 32.50, action = "camera", target = CONFIG.Hero, part = "Head", front = 3.4, up = -0.2, side = 0.3, lookUp = 0.05, fov = 42 },
	{ t = 32.50, action = "pose", who = CONFIG.Hero, name = "shockedHold", time = 0.15 },
	{ t = 32.55, action = "bubble", who = CONFIG.Hero, text = "?!", style = "emote", time = 1.1 },
	{ t = 33.60, action = "camera", target = "MudSword", part = "Blade", front = 1.25, up = 0.6, lookUp = 0.6, fov = 34 },
	{ t = 33.62, action = "camera", target = "MudSword", part = "Blade", front = 1.0, up = 0.6, lookUp = 0.6, fov = 32, time = 1.3 },
	{ t = 34.00, action = "dragonEye", sword = "MudSword", mode = "blink" },
	{ t = 34.40, action = "dragonEye", sword = "MudSword", mode = "glow", level = 2, time = 0.4 },
	{ t = 35.00, action = "fade", to = 1, time = 0.35 },
	{ t = 35.00, action = "stopSound", name = "NightAmbience", fade = 0.8 },
	{ t = 35.00, action = "stopSound", name = "Music", fade = 0.8 },

	------------------------------------------------------------------
	-- 35-43 s: end card
	------------------------------------------------------------------
	{ t = 35.40, action = "endCard", title = CONFIG.EndTitle, subtitle = CONFIG.EndSubtitle },
	{ t = 35.40, action = "sound", name = "Pop", speed = 0.8 },
}

return T
