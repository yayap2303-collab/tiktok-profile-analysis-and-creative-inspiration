--[[
=======================================================================
  Sfx                                                  (ModuleScript)
  Where it goes:  ReplicatedStorage > HussCutscene > Sfx
  Used by:        Director (client)
=======================================================================
  Plays the sounds named in Config.Sounds. A sound with an empty Id is
  skipped without any error, so the cutscene runs before you have
  picked your sounds.
--]]

local ContentProvider = game:GetService("ContentProvider")
local SoundService = game:GetService("SoundService")
local TweenService = game:GetService("TweenService")

local Config = require(script.Parent:WaitForChild("Config"))

local CONFIG = {
	FolderName = "HussCutsceneSounds",
}

local Sfx = {}
Sfx.__index = Sfx

local function usable(id: string?): boolean
	return id ~= nil and id ~= "" and id ~= "rbxassetid://0"
end

function Sfx.new()
	local self = setmetatable({}, Sfx)
	local old = SoundService:FindFirstChild(CONFIG.FolderName)
	if old then
		old:Destroy()
	end
	self.folder = Instance.new("Folder")
	self.folder.Name = CONFIG.FolderName
	self.folder.Parent = SoundService
	self.playing = {} :: { [string]: { Sound } }
	return self
end

-- Load every configured sound in the background so the first play is instant.
function Sfx:preload()
	task.spawn(function()
		local list = {}
		for _, spec in pairs(Config.Sounds) do
			if usable(spec.Id) then
				local s = Instance.new("Sound")
				s.SoundId = spec.Id
				table.insert(list, s)
			end
		end
		pcall(function()
			ContentProvider:PreloadAsync(list)
		end)
	end)
end

function Sfx:play(name: string, opts: { [string]: any }?): Sound?
	local o = opts or {}
	local spec = Config.Sounds[name]
	if not spec then
		warn("[HussTown] No sound named " .. tostring(name) .. " in Config.Sounds")
		return nil
	end
	if not usable(spec.Id) then
		return nil
	end
	local s = Instance.new("Sound")
	s.Name = name
	s.SoundId = spec.Id
	local volume = o.volume or spec.Volume or 0.8
	s.PlaybackSpeed = o.speed or spec.Speed or 1
	s.Looped = (o.loop ~= nil) and o.loop or (spec.Loop == true)
	s.Volume = (o.fadeIn and o.fadeIn > 0) and 0 or volume
	s.Parent = self.folder
	s:Play()
	if o.fadeIn and o.fadeIn > 0 then
		TweenService:Create(s, TweenInfo.new(o.fadeIn), { Volume = volume }):Play()
	end
	self.playing[name] = self.playing[name] or {}
	table.insert(self.playing[name], s)
	if not s.Looped then
		s.Ended:Once(function()
			s:Destroy()
		end)
		task.delay(30, function()
			if s.Parent then
				s:Destroy()
			end
		end)
	end
	return s
end

function Sfx:stop(name: string, fade: number?)
	local list = self.playing[name]
	if not list then
		return
	end
	self.playing[name] = nil
	for _, s in ipairs(list) do
		if s.Parent then
			if fade and fade > 0 then
				local tw = TweenService:Create(s, TweenInfo.new(fade), { Volume = 0 })
				tw:Play()
				tw.Completed:Once(function()
					s:Destroy()
				end)
			else
				s:Destroy()
			end
		end
	end
end

function Sfx:stopAll()
	self.playing = {}
	self.folder:ClearAllChildren()
end

return Sfx
