import { type InternalAxiosRequestConfig } from "axios"
import { afterEach, describe, expect, it } from "vitest"

import { api } from "@/shared/api/client"

import {
  getNoticeVoteParticipants,
  submitNoticeVoteResponse,
  updateNoticeVoteResponse,
} from "./notices-vote.api"

describe("notice vote responses", () => {
  afterEach(() => {
    api.defaults.adapter = undefined
  })

  it("POST submit vote response", async () => {
    let method: string | undefined
    let body: unknown

    api.defaults.adapter = async (config) => {
      method = config.method
      body = config.data
      return {
        data: { success: true, code: "OK", message: "성공", result: null },
        status: 200,
        statusText: "OK",
        headers: {},
        config: config satisfies InternalAxiosRequestConfig,
      }
    }

    await submitNoticeVoteResponse(10, { optionIds: [1, 2] })

    expect(method).toBe("post")
    expect(JSON.parse(String(body))).toEqual({ optionIds: [1, 2] })
  })

  it("PUT update vote response", async () => {
    let method: string | undefined

    api.defaults.adapter = async (config) => {
      method = config.method
      return {
        data: { success: true, code: "OK", message: "성공", result: null },
        status: 200,
        statusText: "OK",
        headers: {},
        config: config satisfies InternalAxiosRequestConfig,
      }
    }

    await updateNoticeVoteResponse(10, { optionIds: [3] })

    expect(method).toBe("put")
  })
})

describe("getNoticeVoteParticipants", () => {
  afterEach(() => {
    api.defaults.adapter = undefined
  })

  it("GET /v1/notices/:id/vote/participants", async () => {
    let method: string | undefined
    let url: string | undefined

    api.defaults.adapter = async (config) => {
      method = config.method
      url = config.url
      return {
        data: {
          success: true,
          code: "OK",
          message: "성공",
          result: { options: [] },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config: config satisfies InternalAxiosRequestConfig,
      }
    }

    await getNoticeVoteParticipants(12)

    expect(method).toBe("get")
    expect(url).toBe("/v1/notices/12/vote/participants")
  })

  it("passes optionId query when provided", async () => {
    let params: unknown

    api.defaults.adapter = async (config) => {
      params = config.params
      return {
        data: {
          success: true,
          code: "OK",
          message: "성공",
          result: { options: [] },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config: config satisfies InternalAxiosRequestConfig,
      }
    }

    await getNoticeVoteParticipants(12, 99)

    expect(params).toEqual({ optionId: 99 })
  })
})
