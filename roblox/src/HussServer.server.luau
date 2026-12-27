--[[
=======================================================================
  HussServer                                                 (Script)
  Where it goes:  ServerScriptService > HussServer
=======================================================================
  Runs on the server when you press Play:
    1. stops your normal character from spawning (the cutscene uses
       its own copy of your avatar),
    2. builds the town square,
    3. builds the actors (your avatar + the supporting cast) and puts
       them in ReplicatedStorage > HussActors for the client.
--]]

local CONFIG = {
	BuildTown = true, -- false if you built your own town by hand
}

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

Players.CharacterAutoLoads = false

local function removeCharacter(player: Player)
	if player.Character then
		player.Character:Destroy()
	end
end
for _, p in ipairs(Players:GetPlayers()) do
	removeCharacter(p)
end
Players.PlayerAdded:Connect(function(p)
	removeCharacter(p)
	p.CharacterAdded:Connect(function(character)
		task.defer(function()
			character:Destroy()
		end)
	end)
end)

local Cutscene = ReplicatedStorage:WaitForChild("HussCutscene")
local TownBuilder = require(Cutscene:WaitForChild("TownBuilder"))
local Cast = require(Cutscene:WaitForChild("Cast"))

if CONFIG.BuildTown then
	local ok, err = pcall(TownBuilder.build)
	if not ok then
		warn("[HussTown] Building the town failed: " .. tostring(err))
	end
end

local ok, err = pcall(Cast.build)
if not ok then
	warn("[HussTown] Building the actors failed: " .. tostring(err))
end
