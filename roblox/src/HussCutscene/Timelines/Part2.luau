--[[
=======================================================================
  Timelines > Part2                                    (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Timelines > Part2
=======================================================================
  EXAMPLE of the next episode, made only by writing a new timeline:
  a slime attacks, the legendary swords fail, the mud sword splats the
  slime and levels up into a STONE sword. About 35 seconds.
  Press 2 in play mode to load it, then P.
--]]

local Config = require(script.Parent.Parent:WaitForChild("Config"))

local V = Vector3.new
local RGB = Color3.fromRGB

local CONFIG = {
	Length = 35,
	Hero = Config.HeroName,
	EndTitle = "PART 3 TOMORROW",
	EndSubtitle = "Follow so you don't miss it",
}

local FIRE, ICE, REX, HUSS = V(-4.8, 0, 0), V(-1.6, 0, 0), V(1.6, 0, 0), V(4.8, 0, 0)
local FRONT = V(0, 0, 30)
local SLIME_START = V(0, 0, -15)

local T = {}
T.length = CONFIG.Length

T.groups = {
	Kids = { "FireKid", "IceKid", "Rex" },
	Crowd = { "Crowd1", "Crowd2", "Crowd3", "Crowd4", "Crowd5" },
}

T.setup = {
	lighting = "Day",
	camera = { target = "MudSword", part = "Blade", front = 1.6, up = 0.6, lookUp = 0.6, fov = 36 },
	actors = {
		FireKid = { pos = FIRE, face = FIRE + FRONT, sword = "Fire", pose = "hold" },
		IceKid = { pos = ICE, face = ICE + FRONT, sword = "Ice", pose = "hold" },
		Rex = { pos = REX, face = REX + FRONT, sword = "Lightning", pose = "hold" },
		[CONFIG.Hero] = { pos = HUSS, face = HUSS + FRONT, sword = "Mud", pose = "hold" },
		Crowd1 = { pos = V(-9, 0, -9), face = V(0, 0, 10) },
		Crowd2 = { pos = V(-5, 0, -10), face = V(0, 0, 10) },
		Crowd3 = { pos = V(6, 0, -10), face = V(0, 0, 10) },
		Crowd4 = { pos = V(10, 0, -9), face = V(0, 0, 10) },
		Crowd5 = { pos = V(12, 0, -4), face = V(0, 0, 10) },
	},
}

T.steps = {
	-- 0-3 s: recap on the eye
	{ t = 0.00, action = "dragonEye", sword = "MudSword", mode = "open", time = 0 },
	{ t = 0.00, action = "badge", text = "PART 2" },
	{ t = 0.10, action = "caption", text = 'My <font color="#C98A4B">MUD</font> sword... has an EYE now', time = 2.7 },
	{ t = 0.10, action = "camera", target = CONFIG.Hero, part = "Head", front = 6, up = -0.8, side = -1, lookUp = 0, fov = 48, time = 2.6 },

	-- 3-9 s: the slime
	{ t = 3.00, action = "camera", pos = V(0, 9, 30), look = V(0, 3, -12), fov = 58 },
	{ t = 3.00, action = "spawnSlime", at = SLIME_START, face = FRONT, size = 6 },
	{ t = 3.10, action = "caption", text = 'Then a <font color="#6EE15A">GIANT SLIME</font> showed up', time = 2.6 },
	{ t = 3.40, action = "slimeHop", to = V(0, 0, -7), hops = 2, time = 1.4 },
	{ t = 4.00, action = "face", who = "Kids", toward = V(0, 0, -7), time = 0.3 },
	{ t = 4.00, action = "walk", who = "Crowd", run = true, to = { V(-34, 0, -20), V(-30, 0, 20), V(30, 0, 22), V(34, 0, -18), V(34, 0, 6) } },
	{ t = 5.00, action = "camera", target = "Rex", part = "Head", front = 6, up = -1.5, side = 2, lookUp = 0.4, fov = 50 },
	{ t = 5.10, action = "bubble", who = "Rex", text = "I got this.", time = 1.5 },
	{ t = 5.60, action = "zap", from = "LightningSword", to = "Slime", time = 0.8 },
	{ t = 5.60, action = "flash", color = RGB(255, 250, 200), time = 0.2 },
	{ t = 6.40, action = "camera", pos = V(-3, 6, 16), look = V(0, 5, -7), fov = 55 },
	{ t = 6.40, action = "slimeGrow", by = 1.5, time = 0.6 },
	{ t = 6.60, action = "caption", text = "...it made it BIGGER", time = 2.2 },
	{ t = 7.30, action = "bubble", who = "FireKid", text = "RUN!!!", time = 1.5 },
	{ t = 7.40, action = "walk", who = "Kids", run = true, to = { V(-22, 0, 14), V(-24, 0, 6), V(-20, 0, 18) } },
	{ t = 7.40, action = "hide", who = "Crowd" },

	-- 9-14 s: everyone ran... except me
	{ t = 9.00, action = "camera", target = CONFIG.Hero, part = "Head", front = 6.5, up = -1, side = -1.5, lookUp = 0, fov = 46 },
	{ t = 9.10, action = "caption", text = 'Everyone ran... <font color="#FFD23F">except me</font>', time = 2.6 },
	{ t = 9.10, action = "face", who = CONFIG.Hero, toward = V(0, 0, -7), time = 0.5 },
	{ t = 10.50, action = "walk", who = CONFIG.Hero, to = V(2.8, 0, -2.2) },
	{ t = 11.80, action = "camera", target = "MudSword", part = "Blade", front = 2, up = 0.6, lookUp = 0.6, fov = 38 },
	{ t = 11.80, action = "dragonEye", sword = "MudSword", mode = "glow", level = 2, time = 0.5 },
	{ t = 11.80, action = "sound", name = "Sting" },
	{ t = 12.00, action = "caption", text = "The eye... was HUNGRY", time = 2.2 },

	-- 13-19 s: MUD vs SLIME
	{ t = 13.20, action = "camera", pos = V(12.5, 4.8, 0.5), look = V(1.6, 3.6, -4.2), fov = 54 },
	{ t = 13.30, action = "slimeHop", to = V(1, 0, -5.6), hops = 1, time = 0.8 },
	{ t = 14.00, action = "swing", who = CONFIG.Hero },
	{ t = 14.42, action = "slimeSplat" },
	{ t = 14.42, action = "flash", color = RGB(220, 255, 200), time = 0.25 },
	{ t = 15.00, action = "caption", text = 'MUD <font color="#FFD23F">beats</font> SLIME', time = 1.8 },
	{ t = 16.20, action = "camera", target = "MudSword", part = "Blade", front = 3, up = 0.3, lookUp = 0.3, fov = 42 },
	{ t = 16.20, action = "pose", who = CONFIG.Hero, name = "raise", time = 0.4 },
	{ t = 16.60, action = "upgradeSword", sword = "MudSword", to = "Stone" },
	{ t = 16.60, action = "shake", intensity = 0.5, time = 0.5 },
	{ t = 16.80, action = "caption", text = "LEVEL UP: STONE SWORD!", color = RGB(215, 220, 235), time = 2.2 },
	{ t = 16.90, action = "badge", text = "LEVEL 2", color = RGB(120, 120, 135) },

	-- 19-25 s: the others come back
	{ t = 19.00, action = "camera", target = CONFIG.Hero, part = "Head", front = 6, up = -2.4, side = 1.5, lookUp = 0.4, fov = 48 },
	{ t = 19.00, action = "pose", who = CONFIG.Hero, name = "hold", time = 0.5 },
	{ t = 19.20, action = "walk", who = "Kids", to = { V(-1.5, 0, 3), V(0.5, 0, 4.5), V(-3, 0, 5) } },
	{ t = 21.00, action = "face", who = "Kids", toward = CONFIG.Hero, time = 0.4 },
	{ t = 21.00, action = "face", who = CONFIG.Hero, toward = V(-1, 0, 4), time = 0.4 },
	{ t = 21.00, action = "camera", pos = V(-6, 4.6, 12), look = V(1.5, 3.4, 0), fov = 50 },
	{ t = 21.30, action = "bubble", who = "IceKid", text = "No way...", time = 1.8 },
	{ t = 22.00, action = "bubble", who = "Rex", text = "That's just... a ROCK.", time = 2.2 },
	{ t = 23.00, action = "bubble", who = CONFIG.Hero, text = "It's STONE.", time = 2 },
	{ t = 23.00, action = "pose", who = CONFIG.Hero, name = "flex", time = 0.4 },

	-- 25-28 s: tease Part 3
	{ t = 25.00, action = "camera", target = "MudSword", part = "Blade", front = 1.3, up = 0.6, lookUp = 0.6, fov = 34 },
	{ t = 25.10, action = "dragonEye", sword = "MudSword", mode = "blink" },
	{ t = 25.30, action = "caption", text = "But the eye... wasn't done growing", time = 3 },
	{ t = 26.00, action = "dragonEye", sword = "MudSword", mode = "glow", level = 3, time = 0.6 },
	{ t = 26.00, action = "sound", name = "Sting" },
	{ t = 26.00, action = "shake", intensity = 0.4, time = 0.6 },
	{ t = 28.40, action = "fade", to = 1, time = 0.4 },

	-- 28.8-35 s: end card
	{ t = 28.80, action = "endCard", title = CONFIG.EndTitle, subtitle = CONFIG.EndSubtitle },
}

return T
