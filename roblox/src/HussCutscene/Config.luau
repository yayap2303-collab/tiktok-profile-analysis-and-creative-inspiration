--[[
=======================================================================
  HUSS TOWN - CUTSCENE CONFIG                         (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Config
=======================================================================
  This is the file you change for normal use. Lines starting with --
  are notes; Roblox ignores them.
=======================================================================
--]]

local CONFIG = {}

-----------------------------------------------------------------------
-- 1. THE HERO "HUSS" = YOUR OWN AVATAR
-----------------------------------------------------------------------
-- Your Roblox UserId. Open your profile on roblox.com; the number in
-- the address bar is your UserId:
--     https://www.roblox.com/users/123456789/profile   ->   123456789
-- Leave it at 0 to use whoever presses Play (in Studio that is you).
CONFIG.UserId = 0

-- The emotes and sword poses need an R15 body. With true, an avatar
-- that is set to R6 on the website is rebuilt as R15 from its outfit.
-- With false, the model comes straight from
-- Players:CreateHumanoidModelFromUserId (R6 avatars then get R6
-- animations and no sword poses).
CONFIG.ForceR15 = true

CONFIG.HeroName = "Huss"

-- Look used only if your avatar can't be loaded (for example in "Run").
CONFIG.HeroFallback = {
	Skin = Color3.fromRGB(234, 184, 146),
	Shirt = Color3.fromRGB(255, 170, 0),
	Pants = Color3.fromRGB(70, 70, 82),
}

-----------------------------------------------------------------------
-- 2. SUPPORTING CAST (built from HumanoidDescription)
-----------------------------------------------------------------------
-- Skin / Shirt / Pants are body colors; they work as simple clothes.
-- Extra = a small accessory built from parts:
--         "FlameHair", "Beanie", "Sunglasses", "Cap" or "" for none.
-- Optional catalog items (0 or "" = none). The number is in the item's
-- Marketplace address, e.g. roblox.com/catalog/4819740796/... -> 4819740796
--     ShirtId, PantsId, FaceId : one number each
--     Hats, Hair, FaceAcc      : "id" or "id,id"
CONFIG.Cast = {
	FireKid = {
		Skin = Color3.fromRGB(255, 205, 160),
		Shirt = Color3.fromRGB(228, 38, 26),
		Pants = Color3.fromRGB(120, 22, 16),
		Extra = "FlameHair",
		ShirtId = 0, PantsId = 0, FaceId = 0, Hats = "", Hair = "", FaceAcc = "",
	},
	IceKid = {
		Skin = Color3.fromRGB(241, 196, 170),
		Shirt = Color3.fromRGB(150, 215, 255),
		Pants = Color3.fromRGB(40, 90, 170),
		Extra = "Beanie",
		ShirtId = 0, PantsId = 0, FaceId = 0, Hats = "", Hair = "", FaceAcc = "",
	},
	Rex = { -- the bully
		Skin = Color3.fromRGB(198, 140, 104),
		Shirt = Color3.fromRGB(22, 22, 26),
		Pants = Color3.fromRGB(12, 12, 14),
		Extra = "Sunglasses",
		ShirtId = 0, PantsId = 0, FaceId = 0, Hats = "", Hair = "", FaceAcc = "",
	},
}

-- Extra townspeople in the background (named Crowd1, Crowd2, ...).
-- Set to 0 for none.
CONFIG.CrowdCount = 5
CONFIG.CrowdShirts = {
	Color3.fromRGB(255, 196, 0),
	Color3.fromRGB(90, 200, 110),
	Color3.fromRGB(255, 120, 190),
	Color3.fromRGB(120, 120, 255),
	Color3.fromRGB(255, 150, 60),
	Color3.fromRGB(60, 200, 200),
}

-----------------------------------------------------------------------
-- 3. ANIMATIONS (Roblox's own default animations, free to use)
-----------------------------------------------------------------------
CONFIG.Animations = { -- R15
	idle = "rbxassetid://507766666",
	walk = "rbxassetid://507777826",
	run = "rbxassetid://507767714",
	wave = "rbxassetid://507770239",
	point = "rbxassetid://507770453",
	laugh = "rbxassetid://507770818",
	cheer = "rbxassetid://507770677",
	dance = "rbxassetid://507771019",
}
CONFIG.AnimationsR6 = { -- only used for R6 bodies
	idle = "rbxassetid://180435571",
	walk = "rbxassetid://180426354",
	run = "rbxassetid://180426354",
	wave = "rbxassetid://128777973",
	point = "rbxassetid://128853357",
	laugh = "rbxassetid://129423131",
	cheer = "rbxassetid://129423030",
	dance = "rbxassetid://182435998",
}

-----------------------------------------------------------------------
-- 4. SOUNDS
-----------------------------------------------------------------------
-- Id = "rbxassetid://NUMBER". An empty Id ("") is skipped silently.
-- The "rbxasset://sounds/..." ones are built into Roblox and work at
-- once. For the rest, see "Finding free sounds" in the README.
CONFIG.Sounds = {
	Whoosh = { Id = "rbxassetid://12222216", Volume = 0.9 }, -- classic sword slash
	SwordGet = { Id = "rbxassetid://12222225", Volume = 0.9 }, -- classic unsheath
	Sparkle = { Id = "", Volume = 0.6 }, -- magic sparkle
	Zap = { Id = "", Volume = 0.8 }, -- lightning crackle
	Splat = { Id = "rbxasset://sounds/impact_water.mp3", Volume = 1, Speed = 0.6 },
	Squish = { Id = "rbxasset://sounds/impact_water.mp3", Volume = 0.35, Speed = 1.5 },
	Thud = { Id = "rbxasset://sounds/action_jump_land.mp3", Volume = 1 },
	Drumroll = { Id = "", Volume = 0.7 },
	CrowdLaugh = { Id = "", Volume = 0.7 },
	NightAmbience = { Id = "", Volume = 0.5 }, -- crickets / night loop
	Sting = { Id = "", Volume = 1 }, -- dramatic sting for the eye
	Pop = { Id = "", Volume = 0.5 }, -- cartoon pop / boing
	Music = { Id = "", Volume = 0.25 }, -- optional background music
}

-----------------------------------------------------------------------
-- 5. CAPTIONS AND SCREEN TEXT
-----------------------------------------------------------------------
CONFIG.CaptionFont = Enum.Font.FredokaOne -- or Enum.Font.GothamBlack
CONFIG.CaptionColor = Color3.fromRGB(255, 255, 255)
CONFIG.CaptionStrokeColor = Color3.fromRGB(0, 0, 0)
CONFIG.CaptionStroke = 0.0055 -- outline thickness, as a share of screen height
CONFIG.CaptionY = 0.19 -- 0 = top of the 9:16 frame, 1 = bottom
CONFIG.CaptionHeight = 0.17 -- size of the caption box (share of frame height)
CONFIG.BubbleFont = Enum.Font.FredokaOne
CONFIG.EndCardFont = Enum.Font.GothamBlack

-----------------------------------------------------------------------
-- 6. CONTROLS AND PLAYBACK
-----------------------------------------------------------------------
CONFIG.Timeline = "Part1" -- which file in HussCutscene > Timelines plays
CONFIG.PlayKey = Enum.KeyCode.P
CONFIG.ResetKey = Enum.KeyCode.R
CONFIG.PartKeys = true -- number keys 1-9 switch to Part1..Part9 (and reset)
CONFIG.StartDelay = 0.4 -- seconds between pressing P and the first frame
CONFIG.HideCoreGui = true -- hide chat, leaderboard, backpack, top bar
CONFIG.ShowHint = true -- small "P = play" hint (hidden while playing)
CONFIG.ShowCropGuides = true -- thin lines showing the 9:16 crop (hidden while playing)

-----------------------------------------------------------------------
-- 7. LIGHTING PRESETS (used by the "lighting" step)
-----------------------------------------------------------------------
CONFIG.Lighting = {
	Day = {
		ClockTime = 14.3,
		Brightness = 2.6,
		ExposureCompensation = 0.05,
		Ambient = Color3.fromRGB(110, 110, 120),
		OutdoorAmbient = Color3.fromRGB(160, 160, 170),
		Saturation = 0.2,
		Contrast = 0.08,
		Tint = Color3.fromRGB(255, 255, 255),
		AtmosphereDensity = 0.25,
		AtmosphereColor = Color3.fromRGB(200, 220, 255),
		Haze = 0.5,
		NightLights = false,
	},
	Night = {
		ClockTime = 21.4,
		Brightness = 1.0,
		ExposureCompensation = 0.35,
		Ambient = Color3.fromRGB(40, 44, 78),
		OutdoorAmbient = Color3.fromRGB(58, 64, 112),
		Saturation = 0.05,
		Contrast = 0.14,
		Tint = Color3.fromRGB(205, 214, 255),
		AtmosphereDensity = 0.34,
		AtmosphereColor = Color3.fromRGB(45, 55, 100),
		Haze = 1.4,
		NightLights = true,
	},
}

return CONFIG
